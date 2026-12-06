import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlogPostBySlug, getRelatedPosts } from "@/lib/blog";
import { getCityBySlug } from "@/lib/cities";
import { formatCop, getGuideData } from "@/lib/guide";
import { priceLevelBadge } from "@/lib/queries";
import { SITE_URL } from "@/lib/site";
import { WHATSAPP_MESSAGE, whatsappUrl } from "@/lib/whatsapp";
import { ServiceBadges } from "@/components/ServiceBadges";
import { GuideWhatsApp } from "@/components/GuideWhatsApp";

// The "mejores ..." guides, one per category, aimed at long-tail searches
// ("perros calientes en Ibagué" and similar). The editorial frame (title,
// meta tags, intro, related guides) lives in src/lib/blog.ts; the list of
// places, menu prices, FAQ and "por barrio" groups are read from Supabase
// on every request (src/lib/guide.ts), so the guide is never out of date
// with the directory. Same reasoning as the category pages: always ask
// Supabase fresh instead of freezing the data at build time.
export const dynamic = "force-dynamic";

const META_DESCRIPTION_MAX = 155;

function buildDescription(template: string, count: number): string {
  const text =
    count > 0
      ? template.replace("{n}", String(count))
      : template.replace("{n} lugares", "Lugares").replace("{n} ", "");
  if (text.length <= META_DESCRIPTION_MAX) return text;
  return `${text.slice(0, META_DESCRIPTION_MAX - 1).replace(/\s+\S*$/, "")}…`;
}

/** JSON-LD for a <script> tag; "<" is escaped so data can never close the tag. */
function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function isHttpUrl(value: string | null | undefined): value is string {
  return !!value && /^https?:\/\//i.test(value);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ ciudad: string; slug: string }>;
}): Promise<Metadata> {
  const { ciudad, slug } = await params;
  const city = getCityBySlug(ciudad);
  const post = city ? getBlogPostBySlug(city.slug, slug) : undefined;

  if (!city || !post) {
    return { title: "Artículo no encontrado — Colcocina" };
  }

  // Same fetch the page makes (cached per request), so the description can
  // state how many places the guide really lists.
  const data = await getGuideData(city.slug, post.slug);
  const description = buildDescription(post.metaDescription, data?.places.length ?? 0);
  const url = `${SITE_URL}/${city.slug}/blog/${post.slug}`;

  return {
    title: post.metaTitle,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: post.metaTitle,
      description,
      url,
      siteName: "Colcocina",
      locale: "es_CO",
      type: "article",
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ ciudad: string; slug: string }>;
}) {
  const { ciudad, slug } = await params;
  const city = getCityBySlug(ciudad);
  const post = city ? getBlogPostBySlug(city.slug, slug) : undefined;

  if (!city || !post) {
    notFound();
  }

  const data = (await getGuideData(city.slug, post.slug)) ?? { places: [], neighborhoods: [], faqs: [] };
  const { places, neighborhoods, faqs } = data;
  const related = getRelatedPosts(post);
  const categoryUrl = `/${city.slug}/categoria/${post.categorySlug}`;
  const pageUrl = `${SITE_URL}/${city.slug}/blog/${post.slug}`;

  // "Actualizado" is the month the page was last built from live data.
  const updated = new Date().toLocaleDateString("es-CO", {
    month: "long",
    year: "numeric",
    timeZone: "America/Bogota",
  });

  const description = buildDescription(post.metaDescription, places.length);

  // Article schema instead of a fake publish date — we'd rather leave
  // dates out than invent one just to satisfy the schema.
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description,
    author: { "@type": "Organization", name: "Colcocina" },
    publisher: { "@type": "Organization", name: "Colcocina" },
    mainEntityOfPage: pageUrl,
  };

  // The places themselves, in the order shown. Only fields that exist.
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: post.title,
    itemListElement: places.map(({ restaurant }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_URL}/${city.slug}/restaurante/${restaurant.slug}`,
      name: restaurant.name,
      ...(isHttpUrl(restaurant.photo_url) ? { image: restaurant.photo_url } : {}),
    })),
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <main className="wrap blog-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(articleJsonLd) }} />
      {places.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(itemListJsonLd) }} />
      )}
      {faqs.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }} />
      )}

      <Link href={categoryUrl} className="back-link">
        ← Volver a {post.categoryLabel}
      </Link>

      <h1>{post.title}</h1>
      <p className="blog-byline">
        Escrito por el equipo de Colcocina · Actualizado: {updated}
      </p>

      {/* Internal link to the category page right in the opening
          paragraph, as close to the top as the content allows. */}
      <p>
        {post.introBefore}
        <Link href={categoryUrl}>{post.introLinkText}</Link>
        {post.introAfter}
      </p>

      {places.length === 0 ? (
        <p className="empty-detail">
          No pudimos cargar la lista en este momento. Puedes verla completa en el{" "}
          <Link href={categoryUrl}>directorio de {post.categoryLabel.toLowerCase()}</Link>.
        </p>
      ) : (
        <div className="gp-list">
          {places.map(({ restaurant, menu }) => {
            const whatsappHref = whatsappUrl(restaurant.whatsapp_number, WHATSAPP_MESSAGE);
            const mapsHref = isHttpUrl(restaurant.maps_link) ? restaurant.maps_link : null;
            const alt = `${post.altLabel} en ${restaurant.name}${
              restaurant.neighborhood ? `, ${restaurant.neighborhood}` : ""
            }, ${city.name}`;
            return (
              <article className="gp-place" key={restaurant.id}>
                <h2 id={restaurant.slug}>{restaurant.name}</h2>

                {restaurant.photo_url && (
                  // Plain <img> like the rest of the site (photos come from
                  // several hosts). Explicit size + lazy loading keeps the
                  // layout from jumping and the first screen light on phones.
                  <img
                    className="gp-photo"
                    src={restaurant.photo_url}
                    alt={alt}
                    width={640}
                    height={400}
                    loading="lazy"
                    decoding="async"
                  />
                )}

                <p className="gp-meta">
                  {restaurant.neighborhood && <span>{restaurant.neighborhood}</span>}
                  <span className="price-badge">{priceLevelBadge(restaurant.price_level)}</span>
                </p>

                {(restaurant.address || restaurant.hours_text) && (
                  <ul className="gp-facts">
                    {restaurant.address && (
                      <li>
                        <strong>Dirección:</strong> {restaurant.address}
                      </li>
                    )}
                    {restaurant.hours_text && (
                      <li>
                        <strong>Horario:</strong> {restaurant.hours_text}
                      </li>
                    )}
                  </ul>
                )}

                <ServiceBadges restaurant={restaurant} />

                {restaurant.blurb && <p className="gp-blurb">{restaurant.blurb}</p>}

                {menu.length > 0 && (
                  <div className="gp-menu">
                    <p className="gp-menu-title">Del menú (según su ficha)</p>
                    <ul>
                      {menu.map((item) => (
                        <li key={item.name}>
                          <span>{item.name}</span>
                          <span className="gp-menu-price">{formatCop(item.price)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="gp-actions">
                  {whatsappHref && (
                    <GuideWhatsApp
                      restaurantId={restaurant.id}
                      restaurantName={restaurant.name}
                      href={whatsappHref}
                    />
                  )}
                  <Link
                    href={`/${city.slug}/restaurante/${restaurant.slug}`}
                    className="gp-btn gp-btn-ficha"
                  >
                    Ver ficha
                  </Link>
                  {mapsHref && (
                    <a
                      href={mapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gp-btn gp-btn-maps"
                    >
                      Cómo llegar
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {neighborhoods.length > 0 && (
        <section className="gp-section">
          <h2>{post.altLabel} en {city.name}: por barrio</h2>
          <ul className="gp-hoods">
            {neighborhoods.map((group) => (
              <li key={group.name}>
                <strong>{group.name}:</strong>{" "}
                {group.places.map((place, index) => (
                  <span key={place.id}>
                    {index > 0 && ", "}
                    <a href={`#${place.slug}`}>{place.name}</a>
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="gp-section">
          <h2>Preguntas frecuentes</h2>
          {faqs.map((faq) => (
            <div className="gp-faq" key={faq.question}>
              <h3>{faq.question}</h3>
              <p>{faq.answer}</p>
            </div>
          ))}
        </section>
      )}

      {related.length > 0 && (
        <section className="gp-section">
          <h2>Más guías de {city.name}</h2>
          <ul className="gp-related">
            {related.map((guide) => (
              <li key={guide.slug}>
                <Link href={`/${city.slug}/blog/${guide.slug}`}>{guide.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="blog-closing">
        <p>
          ¿Conoces un negocio de {post.categoryLabel.toLowerCase()} en {city.name} que debería
          estar en esta lista? <Link href="/agregar">Puedes agregarlo gratis</Link>.
        </p>
        <p>
          También puedes ver{" "}
          <Link href={`/${city.slug}`}>todos los restaurantes de {city.name}</Link> o volver al{" "}
          <Link href={categoryUrl}>directorio de {post.categoryLabel.toLowerCase()}</Link>.
        </p>
      </div>
    </main>
  );
}
