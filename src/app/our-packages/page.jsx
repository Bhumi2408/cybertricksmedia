import PackagesContent from "@/app/components/packages/PackagesContent";
import { getSection } from "@/server/cms";

export const metadata = {
  title: "Our Packages & Pricing | Cybertricks Media Pvt Ltd",
  description:
    "Compare Cybertricks Media's 360° AI-enabled digital marketing, social media, national SEO, local SEO, website design & development and AI services packages. Every deliverable listed — compare side by side and get a tailored quote.",
  alternates: { canonical: "https://www.cybertricksmedia.com/our-packages" },
  robots: { index: true, follow: true },
};

export default async function OurPackagesPage() {
  // Packages & FAQs are managed from the admin panel (/admin/packages)
  const { sets, faqs } = await getSection("packages");
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }}
      />
      <PackagesContent sets={sets} faqs={faqs} />
    </>
  );
}
