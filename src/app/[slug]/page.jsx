import { notFound } from "next/navigation";
import CategoryPage from "@/app/components/CategoryPage";
import ServicePage from "@/app/components/ServicePage";
import { getPages, getSection } from "@/server/cms";
import { categorySubs } from "@/server/menu";

const SITE = "https://www.cybertricksmedia.com";

// Pages come from the admin panel (falls back to src/app/data when nothing is saved)
export async function generateStaticParams() {
  const { categories, services } = await getPages();
  return [...Object.keys(categories), ...Object.keys(services)].map((slug) => ({ slug }));
}

const ld = (data) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { categories: CATEGORIES, services: SERVICE_PAGES } = await getPages();
  const data = CATEGORIES[slug] || SERVICE_PAGES[slug];

  if (!data) {
    return {
      title: "Page Not Found | Cybertricks Media",
      robots: { index: false, follow: false },
    };
  }

  const seo = data.seo || {};
  const title = seo.title || `${data.eyebrow} | Cybertricks Media Pvt Ltd`;
  const description = seo.description || data.intro;
  const url = `${SITE}/${slug}`;
  const ogImage = seo.ogImage || "/images/og/default.jpg";

  return {
    title,
    description,
    keywords: seo.keywords,
    alternates: { canonical: url },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },

  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const [{ categories: CATEGORIES, services: SERVICE_PAGES }, contact] = await Promise.all([getPages(), getSection("contact")]);

  const category = CATEGORIES[slug];
  const service = SERVICE_PAGES[slug] && {
    ...SERVICE_PAGES[slug],
    parent: SERVICE_PAGES[slug].parent?.href ? SERVICE_PAGES[slug].parent : { label: "Services", href: "/services" },
  };
  const data = category || service;

  if (!data) notFound();

  /* ---------- JSON-LD ---------- */
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: data.eyebrow,
    description: data.seo?.description || data.intro,
    url: `${SITE}/${slug}`,
    provider: {
      "@type": "Organization",
      name: "Cybertricks Media Pvt Ltd",
      url: SITE,
      logo: `${SITE}/logo.png`,
      telephone: `+${String(contact.phone).replace(/\D/g, "")}`,
      email: contact.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: contact.address,
        addressLocality: contact.city,
        postalCode: contact.pincode,
        addressCountry: "IN",
      },
    },
    areaServed: { "@type": "Country", name: "India" },
    ...(service && {
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: `${data.eyebrow} Services`,
        itemListElement: (service.groups || []).flatMap((g) =>
          (g.items || []).map((it) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: it.t, description: it.d },
          }))
        ),
      },
    }),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      {
        "@type": "ListItem",
        position: 2,
        name: "Services",
        item: `${SITE}/services`,
      },
      ...(service?.parent
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: service.parent.label,
              item: `${SITE}${service.parent.href}`,
            },
            {
              "@type": "ListItem",
              position: 4,
              name: data.eyebrow,
              item: `${SITE}/${slug}`,
            },
          ]
        : [
            {
              "@type": "ListItem",
              position: 3,
              name: data.eyebrow,
              item: `${SITE}/${slug}`,
            },
          ]),
    ],
  };

  const faqSchema = service?.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: service.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ld(serviceSchema)}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ld(breadcrumbSchema)}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={ld(faqSchema)}
        />
      )}

      {category ? (
        // sub-service list also shows service pages added in the admin under this category
        <CategoryPage data={{ ...category, subs: categorySubs(category, slug, SERVICE_PAGES) }} />
      ) : (
        <ServicePage data={service} />
      )}
    </>
  );
}