"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, HelpCircle, Phone, Plus } from "lucide-react";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import { PACKAGE_SETS } from "@/app/data/packages"; // used by the price calculator (hidden for now)
import PackagesBanner from "./PackagesBanner";
import { useContact } from "@/app/components/layout/SiteDataProvider";
import PricingPlans from "./PricingPlans";
// Price calculator hidden for now — un-comment these lines (and the ones below) to bring it back
// import PriceCalculator from "./PriceCalculator";
// import { scrollToId } from "./utils";

/* ================= FAQ ================= */
function PackagesFAQ({ faqs: PACKAGE_FAQS }) {
  const [open, setOpen] = useState(0);
  return (
    <section className="relative bg-white py-20 lg:py-24">
      <div className="container-x">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-brand-200 bg-white px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-brand-600">
            <HelpCircle className="size-3.5" />
            Pricing FAQs
          </span>
          <h2 className="mt-6 text-[32px] font-extrabold leading-[1.1] tracking-tight text-ink sm:text-[44px]">
            Questions About <span className="grad-text-anim">Our Packages</span>
          </h2>
        </div>

        <div className="mx-auto mt-12 max-w-4xl space-y-3">
          {PACKAGE_FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <motion.div
                key={f.q}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: Math.min(i, 6) * 0.05 }}
                className={`overflow-hidden rounded-2xl border bg-white transition-shadow ${
                  isOpen ? "border-brand-200 shadow-lg shadow-brand-600/10" : "border-line"
                }`}
              >
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    aria-controls={`pkg-faq-${i}`}
                    className="flex w-full items-center gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-[12px] font-bold text-brand-600">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 text-[15px] font-bold leading-snug text-ink sm:text-[16.5px]">{f.q}</span>
                    <Plus className={`size-5 shrink-0 text-brand-600 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} />
                  </button>
                </h3>
                <div
                  id={`pkg-faq-${i}`}
                  role="region"
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 text-[14.5px] leading-relaxed text-ink-soft sm:px-6 sm:pl-[72px] sm:text-[15px]">{f.a}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ================= CTA BAND ================= */
function PackagesCTA() {
  const contact = useContact();
  return (
    <section className="bg-white pb-20 lg:pb-24">
      <div className="container-x">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-brand-700 via-plum-600 to-accent-500 px-6 py-12 text-white sm:px-12 lg:py-14"
        >
          <div className="pointer-events-none absolute -right-20 -top-24 size-[320px] rounded-full bg-white/10 blur-[80px]" />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="max-w-xl text-[28px] font-extrabold leading-tight tracking-tight sm:text-[38px]">
                Not sure which package fits?
              </h2>
              <p className="mt-3 max-w-lg text-[15.5px] text-white/75">
                Tell us about your business and goals — we&apos;ll recommend the right plan or build a custom scope.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={contact.phoneHref}
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-[15px] font-semibold text-brand-700 transition-all duration-300 hover:-translate-y-0.5 hover:text-accent-600"
              >
                <Phone className="size-4" />
                {contact.phone}
              </a>
              {/* WhatsApp + Contact Us side by side, also on mobile */}
              <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto">
              <a
                href={contact.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-white/35 px-3 py-3.5 text-[14px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/12 sm:px-6 sm:text-[15px]"
              >
                <FontAwesomeIcon icon={faWhatsapp} className="h-4 w-4" />
                WhatsApp
              </a>
              <Link
                href="/contact-us"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-white/35 px-3 py-3.5 text-[14px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/12 sm:px-6 sm:text-[15px]"
              >
                Contact Us
                <ArrowRight className="size-4" />
              </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ================= PAGE ================= */
/* sets + faqs come from the admin panel (/admin/packages) */
export default function PackagesContent({ sets, faqs }) {
  const [setIndex, setSetIndex] = useState(0);

  /* ---- Price calculator (hidden for now) ----
  const [payment, setPayment] = useState("annual");
  const [calc, setCalc] = useState({
    setIndex: 0,
    planId: PACKAGE_SETS[0].featured,
    payment: "annual",
    adBudget: 0,
    gst: false,
  });

  // "Calculate my cost" on a plan card → preload the calculator and scroll to it
  const openCalculator = (si, planId) => {
    setCalc((c) => ({ ...c, setIndex: si, planId, payment }));
    scrollToId("calculator");
  };
  ---- */

  return (
    <>
      <PackagesBanner count={sets.reduce((n, s) => n + s.plans.filter((p) => !p.tableOnly).length, 0)} />
      <PricingPlans sets={sets} setIndex={setIndex} setSetIndex={setSetIndex} />
      {/* Price calculator hidden for now
      <PriceCalculator calc={calc} setCalc={setCalc} />
      */}
      {faqs.length > 0 && <PackagesFAQ faqs={faqs} />}
      <PackagesCTA />
    </>
  );
}
