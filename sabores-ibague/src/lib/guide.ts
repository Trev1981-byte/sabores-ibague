import { cache } from "react";
import { getBlogPostBySlug } from "@/lib/blog";
import { getCityBySlug } from "@/lib/cities";
import {
  getApprovedRestaurantsByCategory,
  getCategoryBySlug,
  getMenuItemsForRestaurants,
  isMealName,
  type ListedRestaurant,
} from "@/lib/queries";

// Data layer for the "mejores ..." guide pages (/<ciudad>/blog/<slug>).
// Everything here comes from Supabase: which places are listed, their
// menu lines, the FAQ answers and the "por barrio" groups. Nothing is
// written by hand, so a guide can never claim something the directory
// doesn't actually say.

/**
 * Whether menu prices are shown for every place on a guide (true) or only
 * for featured places, whose owners entered their own menu (false). The
 * category pages use the featured-only rule because a price on a listing
 * we compiled ourselves can be stale; the guides show all prices because
 * that is what the guide spec asked for, each labelled as "según su ficha".
 * Flip this to false to match the category pages.
 */
export const SHOW_PRICES_FOR_ALL = true;

/** Under $1.000 COP is a data-entry slip, not a real price (same rule as getMenuStartPrices). */
const MIN_REAL_PRICE = 1000;
const MAX_MENU_LINES = 3;

export type GuideMenuLine = { name: string; price: number };
export type GuidePlace = {
  restaurant: ListedRestaurant;
  /** Up to three priced lines shown on the card. */
  menu: GuideMenuLine[];
  /** Every on-topic, real-food priced line on the menu (not shown; feeds the price FAQ). */
  mealPrices: GuideMenuLine[];
};
export type GuideFaq = { question: string; answer: string };
export type NeighborhoodGroup = { name: string; places: ListedRestaurant[] };

export type GuideData = {
  places: GuidePlace[];
  neighborhoods: NeighborhoodGroup[];
  faqs: GuideFaq[];
};

export function formatCop(value: number): string {
  return `$${value.toLocaleString("es-CO")}`;
}

function collator() {
  return new Intl.Collator("es", { sensitivity: "base" });
}

// A "neighborhood" that is really a street address ("Calle 67 #19A Bis-21",
// "Av. Guabinal (Calle 64)") can't be grouped as a barrio.
const ADDRESS_LIKE = /^(calle|carrera|cra\.?|cl\.?|kr\.?|av\.?|avenida|diagonal|transversal)\b|#/i;

function normalizeKey(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function groupByNeighborhood(restaurants: ListedRestaurant[]): NeighborhoodGroup[] {
  const groups = new Map<string, NeighborhoodGroup>();
  for (const r of restaurants) {
    const label = r.neighborhood?.trim();
    if (!label || ADDRESS_LIKE.test(label)) continue;
    const key = normalizeKey(label);
    const group = groups.get(key);
    if (group) group.places.push(r);
    else groups.set(key, { name: label, places: [r] });
  }
  const byName = collator();
  return [...groups.values()].sort(
    (a, b) => b.places.length - a.places.length || byName.compare(a.name, b.name)
  );
}

/**
 * True when the free-text hours say the place closes at 10 pm or later
 * (or after midnight). Only looks at times that carry an am/pm marker, so
 * "10-5:00" style entries are ignored rather than guessed at.
 */
function closesLate(hoursText: string): boolean {
  const timePattern = /(\d{1,2})(?:[:.](\d{2}))?\s*([ap])\.?\s?m\b\.?/gi;
  for (const match of hoursText.matchAll(timePattern)) {
    const hour12 = Number(match[1]) % 12;
    const isPm = match[3].toLowerCase() === "p";
    const hour24 = isPm ? hour12 + 12 : hour12;
    if (isPm && hour24 >= 22) return true;
    if (!isPm && hour24 < 5) return true;
  }
  return false;
}

function itemMatcher(pattern: string | undefined): (name: string) => boolean {
  if (!pattern) return () => true;
  const re = new RegExp(pattern, "i");
  return (name) => re.test(normalizeKey(name));
}

function placeLabel(r: ListedRestaurant): string {
  return r.neighborhood ? `${r.name} (${r.neighborhood})` : r.name;
}

function joinNames(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}

export const getGuideData = cache(async (citySlug: string, postSlug: string): Promise<GuideData | null> => {
  const city = getCityBySlug(citySlug);
  const post = city ? getBlogPostBySlug(city.slug, postSlug) : undefined;
  if (!city || !post) return null;

  const category = await getCategoryBySlug(post.categorySlug);
  if (!category) return { places: [], neighborhoods: [], faqs: [] };

  const excluded = new Set(post.excludeSlugs ?? []);
  const listed = (await getApprovedRestaurantsByCategory(category.id, city.name)).filter(
    (r) => !excluded.has(r.slug)
  );
  // Featured first, then alphabetical: a fixed order, so the page (and its
  // ItemList markup) doesn't reshuffle every day like the category page.
  const byName = collator();
  const restaurants = [...listed].sort(
    (a, b) => Number(b.is_featured) - Number(a.is_featured) || byName.compare(a.name, b.name)
  );

  const matchesTopic = itemMatcher(post.priceItemPattern);
  const menus = await getMenuItemsForRestaurants(restaurants.map((r) => r.id));

  const places: GuidePlace[] = restaurants.map((restaurant) => {
    const canShowPrices = SHOW_PRICES_FOR_ALL || restaurant.is_featured;
    const priced = canShowPrices
      ? (menus[restaurant.id] ?? []).filter(
          (m): m is { restaurant_id: string; name: string; price: number } =>
            m.price !== null && m.price >= MIN_REAL_PRICE
        )
      : [];
    // The guide's own food first, then other real dishes; drinks and sides
    // only to fill the remaining lines.
    const isOnTopic = (m: { name: string }) => isMealName(m.name) && matchesTopic(m.name);
    const ordered = [
      ...priced.filter(isOnTopic),
      ...priced.filter((m) => isMealName(m.name) && !matchesTopic(m.name)),
      ...priced.filter((m) => !isMealName(m.name)),
    ];
    return {
      restaurant,
      menu: ordered.slice(0, MAX_MENU_LINES).map((m) => ({ name: m.name, price: m.price })),
      mealPrices: priced.filter(isOnTopic).map((m) => ({ name: m.name, price: m.price })),
    };
  });

  const faqs = buildFaqs(post.altLabel, post.priceQuestion, city.name, places);

  return { places, neighborhoods: groupByNeighborhood(restaurants), faqs };
});

function buildFaqs(
  altLabel: string,
  priceQuestion: string | undefined,
  cityName: string,
  places: GuidePlace[]
): GuideFaq[] {
  const faqs: GuideFaq[] = [];
  const food = altLabel.toLowerCase();

  // 1. Prices: only real food lines (no drinks or sides), from the menus
  //    published on the listings. Skipped unless there are at least two.
  if (priceQuestion) {
    const lines: { price: number; name: string; place: string; id: string }[] = [];
    for (const { restaurant, mealPrices } of places) {
      for (const m of mealPrices) {
        lines.push({ price: m.price, name: m.name, place: restaurant.name, id: restaurant.id });
      }
    }
    if (lines.length >= 2) {
      const sorted = [...lines].sort((a, b) => a.price - b.price);
      const low = sorted[0];
      const high = sorted[sorted.length - 1];
      const placeCount = new Set(lines.map((l) => l.id)).size;
      faqs.push({
        question: priceQuestion,
        answer:
          `Según los menús publicados en las fichas de ${placeCount} ${placeCount === 1 ? "lugar" : "lugares"} de esta guía, ` +
          `los platos (sin bebidas ni adicionales) van desde ${formatCop(low.price)} (${low.name}, en ${low.place}) ` +
          `hasta ${formatCop(high.price)} (${high.name}, en ${high.place}). ` +
          `Son precios de referencia que cada negocio puede cambiar: confírmalos por WhatsApp antes de pedir.`,
      });
    }
  }

  // 2. Delivery: has_delivery on the listing.
  const delivery = places.filter((p) => p.restaurant.has_delivery).map((p) => placeLabel(p.restaurant));
  if (delivery.length > 0) {
    faqs.push({
      question: `¿Qué lugares de ${food} en ${cityName} tienen domicilio?`,
      answer: `Según sus fichas en Colcocina, ofrecen domicilio: ${joinNames(delivery)}. En cada ficha encuentras cómo contactarlos.`,
    });
  }

  // 3. Cheapest tier: price_level "$" on the listing.
  const cheap = places.filter((p) => p.restaurant.price_level === "$").map((p) => placeLabel(p.restaurant));
  if (cheap.length > 0 && cheap.length < places.length) {
    faqs.push({
      question: `¿Cuáles son los lugares de ${food} más económicos en ${cityName}?`,
      answer: `Los que están marcados con precio económico ($) en su ficha son: ${joinNames(cheap)}.`,
    });
  }

  // 4. Late hours: read from the free-text hours, quoted as published.
  const late = places
    .filter((p) => p.restaurant.hours_text && closesLate(p.restaurant.hours_text))
    .map((p) => `${p.restaurant.name} (${p.restaurant.hours_text!.trim()})`);
  if (late.length > 0) {
    faqs.push({
      question: `¿Cuáles lugares de ${food} en ${cityName} abren hasta tarde?`,
      answer: `Según el horario publicado en su ficha, cierran a las 10 p. m. o más tarde: ${joinNames(late)}. Los horarios pueden cambiar, así que confirma antes de ir.`,
    });
  }

  return faqs.slice(0, 4);
}
