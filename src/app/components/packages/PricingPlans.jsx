"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Calculator, Check, Crown, FileText, MapPin, Minus, Search, Share2, Sparkles } from "lucide-react";
import { PACKAGE_SETS, PAYMENT_OPTIONS, inr, instalment, yearlyTotal } from "@/app/data/packages";
import { scrollToId } from "./utils";

export const SET_ICONS = { "digital-360": Sparkles, "social-media": Share2, "national-seo": Search, "local-seo": MapPin };
const ANNUAL = PAYMENT_OPTIONS[0];
/* SEO packages are annual-only, so they always use the annual option */
const optFor = (set, payment) =>
  set.instalments ? PAYMENT_OPTIONS.find((o) => o.id === payment) || ANNUAL : ANNUAL;

/* ================= SMALL UI PIECES ================= */
function Eyebrow({ children, Icon }) {
  return (
    <span className="inline-flex items-center gap-2.5 rounded-full border border-brand-200 bg-white px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-brand-600">
      {Icon && <Icon className="size-3.5" />}
      {children}
    </span>
  );
}

export function SetTabs({ setIndex, onChange, className = "" }) {
  return (
    <div className={`inline-flex max-w-full flex-wrap justify-center gap-1 rounded-[28px] border border-line bg-white p-1.5 shadow-sm ${className}`}>
      {PACKAGE_SETS.map((s, i) => {
        const Icon = SET_ICONS[s.id];
        const active = i === setIndex;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onChange(i)}
            aria-pressed={active}
            className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-[13.5px] font-semibold transition-all duration-300 sm:px-5 sm:text-[14px] ${
              active
                ? "bg-gradient-to-r from-brand-600 to-plum-600 text-white shadow-[0_10px_24px_-12px_rgba(43,57,144,0.7)]"
                : "bg-transparent text-ink-soft hover:bg-brand-50 hover:text-brand-600"
            }`}
          >
            <Icon className="size-4 shrink-0" />
            <span>{s.tab}</span>
          </button>
        );
      })}
    </div>
  );
}

function PaymentToggle({ payment, onChange }) {
  return (
    <div className="inline-flex flex-wrap justify-center gap-1 rounded-2xl border border-line bg-white p-1.5">
      {PAYMENT_OPTIONS.map((o) => {
        const active = o.id === payment;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13.5px] font-semibold transition ${
              active ? "bg-brand-50 text-brand-700 ring-1 ring-brand-200" : "text-ink-soft hover:text-brand-600"
            }`}
          >
            {o.label}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold ${
                o.premium === 0 ? "bg-aqua-100 text-aqua-700" : "bg-accent-50 text-accent-600"
              }`}
            >
              {o.premium === 0 ? "Best value" : `+${Math.round(o.premium * 100)}%`}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Cell({ value, strong }) {
  if (value === true)
    return (
      <span className="mx-auto grid size-6 place-items-center rounded-full bg-aqua-100 text-aqua-700">
        <Check className="size-3.5" strokeWidth={3} />
      </span>
    );
  if (value === null || value === undefined)
    return <Minus className="mx-auto size-4 text-ink-mute/60" aria-label="Not included" />;
  return <span className={strong ? "font-bold text-ink" : "text-ink-soft"}>{value}</span>;
}

/* ================= QUICK PICK ================= */
function QuickPick({ onPick }) {
  const monthly = PAYMENT_OPTIONS.find((o) => o.id === "monthly");
  return (
    <section className="relative bg-white py-20 lg:py-24">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow Icon={Crown}>Which package fits?</Eyebrow>
          <h2 className="mt-6 text-[32px] font-extrabold leading-[1.1] tracking-tight text-ink sm:text-[42px]">
            Four Package Families. <span className="grad-text-anim">Twenty Ways to Grow.</span>
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
            Start with the family that matches your goal, then jump straight to the plan.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {PACKAGE_SETS.map((s, si) => {
            const Icon = SET_ICONS[s.id];
            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: si * 0.12 }}
                className="overflow-hidden rounded-3xl border border-line bg-canvas"
              >
                <div className="flex items-center gap-4 border-b border-line bg-white px-6 py-5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-plum-600 text-white">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-[18px] font-extrabold leading-tight text-ink">{s.title}</h3>
                    <p className="mt-0.5 text-[13px] text-ink-mute">{s.subtitle}</p>
                  </div>
                </div>
                <ul className="divide-y divide-line">
                  {s.plans.map((p, pi) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => onPick(si)}
                        className="group flex w-full items-center gap-4 px-6 py-4 text-left transition hover:bg-white"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2 text-[15.5px] font-bold text-ink">
                            {p.name}
                            {s.featured === p.id && (
                              <span className="rounded-full bg-accent-50 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-accent-600">
                                Recommended
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block truncate text-[13px] text-ink-mute">{p.summary}</span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-[15.5px] font-extrabold text-brand-700">{inr(p.annual)}</span>
                          <span className="block text-[12px] text-ink-mute">
                            {s.instalments ? `or ${inr(instalment(p.annual, monthly))}/mo` : "per year + GST"}
                          </span>
                        </span>
                        <ArrowRight className="size-4 shrink-0 text-ink-mute transition group-hover:translate-x-1 group-hover:text-accent-500" />
                      </button>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ================= PLAN CARD ================= */
function PlanCard({ set, plan, index, payment, onCalculate }) {
  const opt = optFor(set, payment);
  const featured = set.featured === plan.id;
  const amount = instalment(plan.annual, opt);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      className={`relative flex flex-col rounded-3xl p-[1.5px] ${
        featured
          ? "bg-gradient-to-b from-aqua-400 via-plum-500 to-accent-500 shadow-[0_30px_70px_-25px_rgba(124,58,237,0.55)] xl:-mt-4 xl:mb-4"
          : "bg-line"
      }`}
    >
      {featured && (
        <span className="absolute -top-3.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-plum-600 to-accent-500 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-white shadow-lg">
          Recommended
        </span>
      )}

      <div
        className={`flex h-full flex-col rounded-[calc(1.5rem-1.5px)] p-6 ${
          featured ? "bg-gradient-to-b from-[#1a2152] to-[#241b52] text-white" : "bg-white"
        }`}
      >
        <h3 className={`pr-2 text-[19px] font-extrabold leading-tight ${featured ? "text-white" : "text-ink"}`}>{plan.name}</h3>
        <p className={`mt-1 min-h-[40px] text-[13px] leading-snug ${featured ? "text-white/60" : "text-ink-mute"}`}>
          {plan.summary}
        </p>

        <div className="mt-5">
          <AnimatePresence mode="wait">
            <motion.p
              key={`${plan.id}-${payment}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-wrap items-baseline gap-x-1.5"
            >
              <span className={`text-[30px] font-extrabold leading-none tracking-tight ${featured ? "text-white" : "text-ink"}`}>
                {inr(amount)}
              </span>
              <span className={`text-[13px] font-semibold ${featured ? "text-white/60" : "text-ink-mute"}`}>
                {opt.short}
              </span>
            </motion.p>
          </AnimatePresence>
          <p className={`mt-2 text-[12px] leading-snug ${featured ? "text-white/55" : "text-ink-mute"}`}>
            {!set.instalments
              ? "Annual plan · GST applicable"
              : opt.count === 1
              ? "Billed once a year + GST"
              : `${opt.count} instalments · ${inr(yearlyTotal(plan.annual, opt))} / year + GST`}
          </p>
        </div>

        <Link
          href="/contact-us"
          className={`mt-6 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[14px] font-semibold transition-all duration-300 hover:-translate-y-0.5 ${
            featured
              ? "bg-white text-brand-700 hover:text-accent-600"
              : "bg-gradient-to-r from-brand-600 to-plum-600 text-white shadow-[0_12px_30px_-12px_rgba(43,57,144,0.6)]"
          }`}
        >
          Get Started
          <ArrowRight className="size-4" />
        </Link>
        <button
          type="button"
          onClick={() => onCalculate(plan.id)}
          className={`mt-2.5 inline-flex items-center justify-center gap-1.5 text-[12.5px] font-semibold transition ${
            featured ? "text-aqua-300 hover:text-white" : "text-brand-600 hover:text-accent-500"
          }`}
        >
          <Calculator className="size-3.5" />
          Calculate my cost
        </button>

        <div className={`my-6 h-px ${featured ? "bg-white/15" : "bg-line"}`} />

        <ul className="space-y-3">
          {plan.highlights.map((h) => (
            <li key={h} className="flex items-start gap-2.5 text-[13.5px] leading-snug">
              <span
                className={`mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full ${
                  featured ? "bg-aqua-400/20 text-aqua-300" : "bg-aqua-100 text-aqua-700"
                }`}
              >
                <Check className="size-3" strokeWidth={3} />
              </span>
              <span className={featured ? "text-white/85" : "text-ink-soft"}>{h}</span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => scrollToId("compare")}
          className={`mt-auto pt-6 text-left text-[12.5px] font-semibold underline-offset-4 hover:underline ${
            featured ? "text-white/70" : "text-ink-mute"
          }`}
        >
          See every deliverable ↓
        </button>
      </div>
    </motion.div>
  );
}

/* ================= COMPARISON TABLE ================= */
function CompareTable({ set }) {
  const n = set.plans.length;
  const featuredIdx = set.plans.findIndex((p) => p.id === set.featured);
  const colCls = (i) => (i === featuredIdx ? "bg-plum-50/60" : "");

  const priceRow = {
    label: set.instalments ? "Annual fee" : "Annual package price (INR)",
    values: set.plans.map((p) => inr(p.annual)),
    strong: true,
    highlight: true,
  };
  const instalmentRows = set.instalments
    ? PAYMENT_OPTIONS.filter((o) => o.count > 1).map((o) => ({
        label: `${o.label} instalment (+${Math.round(o.premium * 100)}%)`,
        values: set.plans.map((p) => inr(instalment(p.annual, o))),
      }))
    : [];

  const sectionRow = (title, no) => (
    <tr key={"s-" + title}>
      <th
        colSpan={n + 1}
        scope="colgroup"
        className="sticky left-0 bg-gradient-to-r from-brand-700 via-brand-600 to-plum-600 px-5 py-3 text-left text-[12px] font-bold uppercase tracking-[0.12em] text-white"
      >
        {String(no).padStart(2, "0")} / {title}
      </th>
    </tr>
  );

  const row = ({ key, label, values, strong, highlight }) => (
    <tr key={key} className={`border-b border-line last:border-0 ${highlight ? "bg-brand-50" : strong ? "bg-aqua-50" : "bg-white even:bg-canvas"}`}>
      <th
        scope="row"
        className={`sticky left-0 z-[1] w-[34%] min-w-[220px] bg-inherit px-5 py-3.5 text-left text-[13.5px] leading-snug ${
          strong ? "font-bold text-ink" : "font-medium text-ink-soft"
        }`}
      >
        {label}
      </th>
      {values.map((v, i) => (
        <td key={i} className={`px-3 py-3.5 text-center text-[13.5px] leading-snug ${colCls(i)}`}>
          <Cell value={v} strong={strong} />
        </td>
      ))}
    </tr>
  );

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_30px_70px_-35px_rgba(43,57,144,0.35)]">
      <div className="border-b border-line bg-canvas px-5 py-3 text-[12.5px] text-ink-mute">{set.legend}</div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse">
          <thead>
            <tr className="bg-[#14193d] text-white">
              <th scope="col" className="sticky left-0 z-[2] bg-[#14193d] px-5 py-4 text-left text-[13px] font-bold uppercase tracking-[0.1em]">
                Package
              </th>
              {set.plans.map((p, i) => (
                <th key={p.id} scope="col" className={`px-3 py-4 text-center ${i === featuredIdx ? "bg-plum-700/60" : ""}`}>
                  <span className="block text-[15px] font-extrabold">{p.name}</span>
                  {i === featuredIdx && (
                    <span className="mt-1 inline-block rounded-full bg-accent-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                      Recommended
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {set.instalments ? (
              <>
                {sectionRow("Pricing & Payment Options", 1)}
                {[priceRow, ...instalmentRows].map((r) => row({ key: r.label, ...r }))}
              </>
            ) : null}
            {set.sections.map((sec, si) => [
              sectionRow(sec.title, set.instalments ? si + 2 : si + 1),
              // SEO sets: price row sits at the top of their "Pricing & Coverage" section
              ...(!set.instalments && si === 0 ? [row({ key: "price", ...priceRow })] : []),
              ...sec.rows.map(([label, values, strong]) =>
                row({ key: sec.title + label, label, values, strong }),
              ),
            ])}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ================= NOTES ================= */
function Notes({ set }) {
  return (
    <div className="mt-10 rounded-3xl border border-accent-100 bg-gradient-to-br from-accent-50/70 via-white to-aqua-50/60 p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-plum-600 to-accent-500 text-white">
          <FileText className="size-4.5" />
        </span>
        <h3 className="text-[18px] font-extrabold text-ink">Commercial Terms &amp; Scope Notes</h3>
      </div>
      <ol className="mt-6 grid gap-3 md:grid-cols-2">
        {set.notes.map((note, i) => (
          <li key={i} className="flex gap-3 rounded-2xl border border-line bg-white/80 p-4 text-[13.5px] leading-relaxed text-ink-soft">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-600">
              {i + 1}
            </span>
            <span>{note}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ================= MAIN ================= */
export default function PricingPlans({ setIndex, setSetIndex, payment, setPayment, onCalculate }) {
  const set = PACKAGE_SETS[setIndex];

  const pickSet = (i) => {
    setSetIndex(i);
    scrollToId("plans");
  };

  return (
    <>
      <QuickPick onPick={pickSet} />

      {/* ============ PLANS ============ */}
      <section id="plans" className="relative overflow-hidden bg-canvas py-20 lg:py-24">
        <div className="pointer-events-none absolute -left-40 top-20 size-[430px] rounded-full bg-aqua-400/16 blur-[135px]" />
        <div className="pointer-events-none absolute -right-40 bottom-1/3 size-[430px] rounded-full bg-accent-400/16 blur-[135px]" />

        <div className="container-x relative z-10">
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow Icon={Sparkles}>Packages &amp; Fee</Eyebrow>
            <h2 className="mt-6 text-[32px] font-extrabold leading-[1.1] tracking-tight text-ink sm:text-[44px]">
              Choose the Plan That <span className="grad-text-anim">Matches Your Ambition</span>
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
              All prices in INR, excluding GST. 360° and Social Media plans can also be split into instalments.
            </p>
          </div>

          <div className="mt-10 flex flex-col items-center gap-4">
            <SetTabs setIndex={setIndex} onChange={setSetIndex} />
            {set.instalments ? (
              <PaymentToggle payment={payment} onChange={setPayment} />
            ) : (
              <p className="rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-ink-soft ring-1 ring-line">
                Annual plans · GST applicable
              </p>
            )}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={set.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <p className="mt-10 text-center text-[13px] font-bold uppercase tracking-[0.14em] text-brand-600">
                {set.title} <span className="text-ink-mute">/ {set.subtitle}</span>
              </p>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 xl:gap-4">
                {set.plans.map((p, i) => (
                  <PlanCard
                    key={p.id}
                    set={set}
                    plan={p}
                    index={i}
                    payment={payment}
                    onCalculate={(planId) => onCalculate(setIndex, planId)}
                  />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ============ COMPARE ============ */}
      <section id="compare" className="relative bg-white py-20 lg:py-24">
        <div className="container-x">
          <div className="flex flex-col items-center gap-5 text-center">
            <Eyebrow Icon={FileText}>Full comparison</Eyebrow>
            <h2 className="max-w-3xl text-[32px] font-extrabold leading-[1.1] tracking-tight text-ink sm:text-[44px]">
              Every Deliverable, <span className="grad-text-anim">Side by Side</span>
            </h2>
            <SetTabs setIndex={setIndex} onChange={setSetIndex} />
          </div>

          <div className="mt-10">
            <CompareTable set={set} />
            <p className="mt-3 text-center text-[12px] text-ink-mute lg:hidden">Swipe the table sideways to see all plans →</p>
            <Notes set={set} />
          </div>
        </div>
      </section>
    </>
  );
}
