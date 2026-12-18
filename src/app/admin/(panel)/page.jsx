import Link from "next/link";
import { ArrowRight, Briefcase, Images, Layers, Package, Phone } from "lucide-react";
import { getPages, getSection } from "@/server/cms";
import { isDbConfigured } from "@/server/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [jobs, gallery, packages, pages] = await Promise.all([
    getSection("jobs"),
    getSection("gallery"),
    getSection("packages"),
    getPages(),
  ]);
  const liveJobs = jobs.jobs.filter((j) => j.active !== false);

  const cards = [
    { href: "/admin/jobs", Icon: Briefcase, title: "Careers / Jobs", stat: `${liveJobs.length} live job posts`, desc: "Add, edit, hide or remove job openings on the Careers page." },
    { href: "/admin/gallery", Icon: Images, title: "Gallery", stat: `${gallery.items.length} photos & videos`, desc: "Upload photos and videos, set categories and order." },
    { href: "/admin/contact", Icon: Phone, title: "Contact Details", stat: "Phone · Email · Address", desc: "Used in the header, footer, contact page and Google schema." },
    { href: "/admin/services", Icon: Layers, title: "Service Pages", stat: `${Object.keys(pages.categories).length} categories · ${Object.keys(pages.services).length} services`, desc: "Edit page text, SEO, FAQs and images, or create new service pages." },
    { href: "/admin/packages", Icon: Package, title: "Packages", stat: `${packages.sets.length} families · ${packages.sets.reduce((n, s) => n + s.plans.length, 0)} plans`, desc: "Plans, prices, comparison table, notes and FAQs." },
  ];

  return (
    <div className="pb-12">
      <h1 className="text-[26px] font-extrabold tracking-tight text-ink sm:text-[30px]">Welcome back 👋</h1>
      <p className="mt-1 text-[14.5px] text-ink-soft">Pick what you want to update. Saved changes appear on the website straight away.</p>

      {!isDbConfigured() && (
        <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[14px] text-amber-800">
          MONGODB_URI is not set in the server&apos;s .env file — changes cannot be saved until a database is connected.
        </p>
      )}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ href, Icon, title, stat, desc }) => (
          <Link
            key={href}
            href={href}
            className="group rounded-2xl border border-line bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg"
          >
            <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-brand-600 to-plum-600 text-white">
              <Icon className="size-5" />
            </span>
            <h2 className="mt-4 text-[17px] font-extrabold text-ink">{title}</h2>
            <p className="mt-0.5 text-[13px] font-semibold text-brand-600">{stat}</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">{desc}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-mute group-hover:text-accent-600">
              Manage <ArrowRight className="size-4 transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
