import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import {
  getApprovedRestaurantsByCategory,
  getCategoryBySlug,
  getCategoryDescription,
  getMenuStartPrices,
  logRestaurantImpressions,
  priceLevelBadge,
} from "@/lib/queries";
import { getCityBySlug } from "@/lib/cities";
import { getBlogPostByCategorySlug } from "@/lib/blog";
import { ServiceBadges } from "@/components/ServiceBadges";
import { LikeButton } from "@/components/LikeButton";
import { CardWhatsApp } from "@/components/CardWhatsApp";
import { SITE_URL } from "@/lib/site";
import { WHATSAPP_MESSAGE, whatsappUrl } from "@/lib/whatsapp";

// Same reasoning as the home page: always ask Supabase fresh, never freeze
// this page's data at build time.
export const dynamic = "force-dynamic";

// How long a restaurant keeps its "Nuevo" badge after being added — long
// enough to actually be seen by returning visitors, short enough that the
// badge still means something instead of sitting on half the category
// forever.
const NEW_BADGE_DAYS = 30;

function isNewListing(createdAt: string): boolean {
  const ageMs = Date.now() - new Date(createdAt).getTime();
  return ageMs < NEW_BADGE_DAYS * 24 * 60 * 60 * 1000;
}

const CLICKABLE_SEO: Record<
  string,
  { title: (n: number, city: string) => string; description: (n: number, city: string) => string }
> = {
  hamburguesas: {
    title: (n, city) => `Hamburguesas en ${city}: ${n} lugares, menú y domicilio`,
    description: (n, city) =>
      `${n} hamburgueserías aprobadas en ${city} con menú y precios, barrio, horario, domicilio y WhatsApp directo. Compara y pide sin intermediarios.`,
  },
  pizza: {
    title: (n, city) => `Pizza en ${city}: ${n} pizzerías con menú y WhatsApp`,
    description: (n, city) =>
      `${n} pizzerías aprobadas en ${city} con menú, barrio, horario, domicilio y contacto directo por WhatsApp. Compara opciones y pide sin intermediarios.`,
  },
};

// Every category used to inherit the site-wide "Colcocina" title, which
// meant a search for "hamburguesas Ibagué" had nothing on the page itself
// to match against. Each category now gets its own title and description,
// built from real data (the category name and how many places are on it)
// instead of generic filler.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ ciudad: string; slug: string }>;
}): Promise<Metadata> {
  const { ciudad, slug } = await params;
  const city = getCityBySlug(ciudad);
  const category = await getCategoryBySlug(slug);

  if (!city || !category) {
    return { title: "Categoría no encontrada — Colcocina" };
  }

  const restaurants = await getApprovedRestaurantsByCategory(category.id, city.name);
  const count = restaurants.length;
  const categoryLower = category.label.toLowerCase();

  let title = `${category.label} en ${city.name} — Colcocina`;
  let description =
    count > 0
      ? `${count} ${count === 1 ? "lugar verificado" : "lugares verificados"} de ${categoryLower} en ${city.name}: teléfono, WhatsApp y menú, todo en un solo lugar.`
      : `Descubre los mejores lugares de ${categoryLower} en ${city.name} — teléfono, WhatsApp y menú.`;

  // The two categories that show up often in Google but get almost no
  // clicks ("hamburguesas ibague", "pizza ibague") get a title and
  // description that say what a visitor gets: how many places, menu,
  // delivery/WhatsApp. The count comes from the database, so it stays true
  // as places are added. Both stay under 60 / 155 characters.
  const clickable = count > 0 ? CLICKABLE_SEO[category.slug] : undefined;
  if (clickable) {
    title = clickable.title(count, city.name);
    description = clickable.description(count, city.name);
  }
  const url = `${SITE_URL}/${city.slug}/categoria/${category.slug}`;

  return {
    title,
    description,
    // Same reasoning as the city home page's canonical: declares this URL
    // as the authoritative one so Search Console doesn't flag it as a
    // duplicate against any other domain/host the page is also reachable
    // through.
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "Colcocina",
      locale: "es_CO",
      type: "website",
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ ciudad: string; slug: string }>;
}) {
  const { ciudad, slug } = await params;
  const city = getCityBySlug(ciudad);
  const category = await getCategoryBySlug(slug);

  if (!city || !category) {
    notFound();
  }

  const [restaurants, description] = await Promise.all([
    getApprovedRestaurantsByCategory(category.id, city.name),
    getCategoryDescription(category.id, city.name),
  ]);

  // Cheapest real food item per restaurant, shown as "Menú desde $X" on the
  // card photo. Only featured restaurants (the ones whose owners entered
  // their own menu) show prices — a price on a listing we compiled
  // ourselves could be stale, and diners would find out on WhatsApp.
  const startPrices = await getMenuStartPrices(
    restaurants.filter((r) => r.is_featured).map((r) => r.id)
  );

  // The one blog article written for this specific category, if it exists
  // yet — not every category has one. Shown below the listings as a small
  // "related guide" link, which is what gives that article a real internal
  // link pointing at it instead of only living in the sitemap.
  const relatedPost = getBlogPostByCategorySlug(city.slug, category.slug);

  // Every restaurant card shown here counts as one "impression" for that
  // restaurant — scheduled with after() so it runs once the page has
  // already been sent to the visitor, instead of adding a database
  // round-trip to the page they're waiting on.
  after(() => logRestaurantImpressions(restaurants.map((restaurant) => restaurant.id)));

  // Tells Google this page is a list of specific, named places — not just
  // a pile of cards and photos. Only listed restaurants go in here; no
  // ratings or hours are claimed, since that data isn't something we
  // reliably have for every listing yet.
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${category.label} en ${city.name}`,
    itemListElement: restaurants.map((restaurant, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_URL}/${city.slug}/restaurante/${restaurant.slug}`,
      name: restaurant.name,
    })),
  };

  return (
    <main className="wrap">
      {restaurants.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      )}

      <Link href={`/${city.slug}`} className="back-link">
        ← Volver a todas las categorías
      </Link>

      <div className="detail-head">
        <span className="detail-emoji" aria-hidden="true">
          {category.emoji}
        </span>
        {/* city.name comes from the URL's city segment (src/lib/cities.ts),
            so every city's page names its own city. */}
        <h1>
          {category.label} en {city.name}
        </h1>
      </div>

      {description && <p className="category-intro">{description}</p>}

      {restaurants.length === 0 ? (
        <p className="empty-detail">
          Todavía no hay restaurantes publicados en {category.label}. Vuelve
          pronto.
        </p>
      ) : (
        <div className="restaurant-list">
          {restaurants.map((restaurant) => {
            // Only restaurants with a WhatsApp number get the card button;
            // phone-only listings keep their card exactly as before.
            const whatsappHref = whatsappUrl(restaurant.whatsapp_number, WHATSAPP_MESSAGE);
            const startPrice = startPrices[restaurant.id];
            return (
            <div className="restaurant-card" key={restaurant.id}>
              <Link href={`/${city.slug}/restaurante/${restaurant.slug}`} className="restaurant-card-link">
                <div className="restaurant-card-media">
                  {restaurant.photo_url ? (
                    <img
                      src={restaurant.photo_url}
                      alt={restaurant.name}
                      className="restaurant-card-photo"
                    />
                  ) : (
                    <div className="restaurant-card-photo restaurant-card-photo-empty" aria-hidden="true">
                      🍽️
                    </div>
                  )}
                  {startPrice !== undefined && (
                    <span className="restaurant-card-from">
                      Menú desde ${startPrice.toLocaleString("es-CO")}
                    </span>
                  )}
                </div>
                <div className="restaurant-card-body">
                  <p className="name">{restaurant.name}</p>
                  <p className="meta">{restaurant.neighborhood}</p>
                  <div className="price-row">
                    <span className="price-badge">{priceLevelBadge(restaurant.price_level)}</span>
                  </div>
                  <ServiceBadges restaurant={restaurant} />
                  {restaurant.blurb && <p className="blurb">{restaurant.blurb}</p>}
                  <span className="restaurant-card-cta">Ver menú y pedir →</span>
                </div>
              </Link>
              {whatsappHref && (
                <CardWhatsApp
                  restaurantId={restaurant.id}
                  restaurantName={restaurant.name}
                  href={whatsappHref}
                />
              )}
              {isNewListing(restaurant.created_at) && (
                <span className="new-badge">Nuevo</span>
              )}
              <LikeButton restaurantId={restaurant.id} />
            </div>
            );
          })}
        </div>
      )}

      {relatedPost && (
        <div className="category-blog-box">
          <p>Guía relacionada</p>
          <Link href={`/${city.slug}/blog/${relatedPost.slug}`}>{relatedPost.title}</Link>
        </div>
      )}
    </main>
  );
}
