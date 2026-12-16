import PackagesContent from "@/app/components/packages/PackagesContent";
import { PACKAGE_FAQS } from "@/app/data/packages";

export const metadata = {
  title: "Our Packages & Pricing | Cybertricks Media Pvt Ltd",
  description:
    "Compare Cybertricks Media's 360° AI-enabled digital marketing, social media, national SEO and local SEO packages. Annual plans with flexible instalments, every deliverable listed, plus an instant price calculator.",
  alternates: { canonical: "https://www.cybertricksmedia.com/our-packages" },
  robots: { index: true, follow: true },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: PACKAGE_FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function OurPackagesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }}
      />
      <PackagesContent />
    </>
  );
}
