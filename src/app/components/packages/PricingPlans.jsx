"use client";

import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Crown, FileText, Lock, MapPin, Minus, Monitor, Search, Share2, Sparkles, Unlock } from "lucide-react";
import { PAYMENT_OPTIONS, inr, instalment, yearlyTotal } from "@/app/data/packages";
import UnlockModal from "./UnlockModal";
import { scrollToId } from "./utils";

export const SET_ICONS = { "digital-360": Sparkles, "social-media": Share2, "national-seo": Search, "local-seo": MapPin, website: Monitor };

/*
 * ===== PRICING SWITCH =====
 * true  → catalogue mode: prices on cards, "Which package fits?" section,
 *         payment toggle, price rows in the table, full table open (no Unlock Now).
 * false → prices hidden, table shows 3 sections and the rest sits behind "Unlock Now".
 * (Price calculator stays hidden either way — see PackagesContent.jsx)
 */
const SHOW_PRICING = false;

const ANNUAL = PAYMENT_OPTIONS[0];
/* plans without a fixed price (annual = null) show "Custom quote" */
const CUSTOM = "Custom quote";
const hasPrice = (p) => typeof p.annual === "number";
/* table-only columns (e.g. "Customized") are not shown as plan cards */
const cardPlans = (set) => set.plans.filter((p) => !p.tableOnly);

/* Column highlight colours chosen in the admin panel (full class names so Tailwind keeps them) */
export const COLUMN_COLORS = {
  purple: { cell: "bg-plum-100/70", head: "bg-plum-600" },
  blue: { cell: "bg-brand-100/70", head: "bg-brand-600" },
  pink: { cell: "bg-accent-100/70", head: "bg-accent-500" },
  aqua: { cell: "bg-aqua-100/70", head: "bg-aqua-600" },
  amber: { cell: "bg-amber-100/70", head: "bg-amber-500" },
  green: { cell: "bg-emerald-100/70", head: "bg-emerald-600" },
};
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

export function SetTabs({ sets: PACKAGE_SETS, setIndex, onChange, className = "" }) {
  return (
    <div className={`inline-flex max-w-full flex-wrap justify-center gap-1 rounded-[28px] border border-line bg-white p-1.5 shadow-sm ${className}`}>
      {PACKAGE_SETS.map((s, i) => {
        const Icon = SET_ICONS[s.id] || Sparkles;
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
function QuickPick({ sets: PACKAGE_SETS, onPick }) {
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
            const Icon = SET_ICONS[s.id] || Sparkles;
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
                  {cardPlans(s).map((p, pi) => (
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
                          <span className="block text-[15.5px] font-extrabold text-brand-700">{hasPrice(p) ? inr(p.annual) : CUSTOM}</span>
                          <span className="block text-[12px] text-ink-mute">
                            {!hasPrice(p) ? "tailored to you" : s.oneTime ? "one-time + GST" : s.instalments ? `or ${inr(instalment(p.annual, monthly))}/mo` : "per year + GST"}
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
function PlanCard({ set, plan, index, payment, onQuote, roomy }) {
  const featured = set.featured === plan.id;
  const opt = optFor(set, payment);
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
        className={`flex h-full flex-col rounded-[calc(1.5rem-1.5px)] ${roomy ? "p-7" : "p-6 xl:px-5"} ${
          featured ? "bg-gradient-to-b from-[#1a2152] to-[#241b52] text-white" : "bg-white"
        }`}
      >
        <h3 className={`pr-2 text-[19px] font-extrabold leading-tight ${featured ? "text-white" : "text-ink"}`}>{plan.name}</h3>
        <p className={`mt-1 min-h-[40px] text-[13px] leading-snug ${featured ? "text-white/60" : "text-ink-mute"}`}>
          {plan.summary}
        </p>

        {SHOW_PRICING && (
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
                  {hasPrice(plan) ? inr(amount) : CUSTOM}
                </span>
                <span className={`text-[13px] font-semibold ${featured ? "text-white/60" : "text-ink-mute"}`}>
                  {hasPrice(plan) && (set.oneTime ? "one-time" : opt.short)}
                </span>
              </motion.p>
            </AnimatePresence>
            <p className={`mt-2 text-[12px] leading-snug ${featured ? "text-white/55" : "text-ink-mute"}`}>
              {!hasPrice(plan)
                ? "Priced to your requirements"
                : set.oneTime
                ? "One-time payment · GST applicable"
                : !set.instalments
                ? "Annual plan · GST applicable"
                : opt.count === 1
                ? "Billed once a year + GST"
                : `${opt.count} instalments · ${inr(yearlyTotal(plan.annual, opt))} / year + GST`}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => onQuote(plan)}
          className={`mt-6 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[14px] font-semibold transition-all duration-300 hover:-translate-y-0.5 ${
            featured
              ? "bg-white text-brand-700 hover:text-accent-600"
              : "bg-gradient-to-r from-brand-600 to-plum-600 text-white shadow-[0_12px_30px_-12px_rgba(43,57,144,0.6)]"
          }`}
        >
          Get a Quote
          <ArrowRight className="size-4" />
        </button>
        {/* Price calculator hidden for now
        <button
          type="button"
          onClick={() => onCalculate(set, plan.id)}
          className={`mt-2.5 inline-flex items-center justify-center gap-1.5 text-[12.5px] font-semibold transition ${
            featured ? "text-aqua-300 hover:text-white" : "text-brand-600 hover:text-accent-500"
          }`}
        >
          <Calculator className="size-3.5" />
          Calculate my cost
        </button>
        */}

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
// Sections shown openly; everything after this sits blurred behind "Unlock Now"
const OPEN_SECTIONS = 3;

function CompareTable({ set, unlocked, onUnlock }) {
  const n = set.plans.length;
  const featuredIdx = set.plans.findIndex((p) => p.id === set.featured);
  // column colour: admin-chosen highlight, else a soft tint for the recommended plan
  const colCls = (i) => COLUMN_COLORS[set.plans[i]?.highlight]?.cell || (i === featuredIdx ? "bg-plum-50/60" : "");
  const headCls = (i) => COLUMN_COLORS[set.plans[i]?.highlight]?.head || (i === featuredIdx ? "bg-plum-700/60" : "");

  // Responsive sizing: more columns → slightly tighter cells, then the table scrolls sideways inside its box
  const labelW = n > 6 ? 200 : 240;
  const colW = n <= 4 ? 170 : n <= 6 ? 140 : 120;
  const minW = labelW + n * colW;
  const cellPad = n > 5 ? "px-2" : "px-3";
  const cellText = n > 6 ? "text-[12.5px]" : "text-[13.5px]";
  const labelPad = n > 5 ? "px-4" : "px-5";

  const priceRow = {
    label: set.oneTime ? "One-time price (INR)" : set.instalments ? "Annual fee" : "Annual package price (INR)",
    values: set.plans.map((p) => (hasPrice(p) ? inr(p.annual) : p.tableOnly ? "" : CUSTOM)),
    strong: true,
    highlight: true,
  };
  const instalmentRows = set.instalments
    ? PAYMENT_OPTIONS.filter((o) => o.count > 1).map((o) => ({
        label: `${o.label} instalment (+${Math.round(o.premium * 100)}%)`,
        values: set.plans.map((p) => (hasPrice(p) ? inr(instalment(p.annual, o)) : "")),
      }))
    : [];
  // 360° / Social get their own "Pricing & Payment Options" section first, so numbering shifts by 1
  const pricingSection = SHOW_PRICING && set.instalments;
  const offset = pricingSection ? 1 : 0;

  const openSections = unlocked ? set.sections : set.sections.slice(0, OPEN_SECTIONS);
  const lockedSections = unlocked ? [] : set.sections.slice(OPEN_SECTIONS);
  const lockedRows = lockedSections.reduce((t, sec) => t + sec.rows.length, 0);

  const cols = (
    <colgroup>
      {/* label column: narrower on phones so more of the plans are visible */}
      <col className={n > 6 ? "w-[150px] sm:w-[200px]" : "w-[150px] sm:w-[240px]"} />
      {set.plans.map((p) => (
        <col key={p.id} />
      ))}
    </colgroup>
  );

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
        className={`sticky left-0 z-[1] bg-inherit ${labelPad} py-3.5 text-left ${cellText} leading-snug ${
          strong ? "font-bold text-ink" : "font-medium text-ink-soft"
        }`}
      >
        {label}
      </th>
      {set.plans.map((_, i) => (
        <td key={i} className={`${cellPad} py-3.5 text-center ${cellText} leading-snug ${colCls(i)}`}>
          <Cell value={values[i]} strong={strong} />
        </td>
      ))}
    </tr>
  );

  const rowsFor = (sections, start) =>
    sections.map((sec, si) => [
      sectionRow(sec.title, offset + start + si + 1),
      // SEO sets: price row sits at the top of their "Pricing & Coverage" section
      ...(SHOW_PRICING && !set.instalments && start + si === 0 ? [row({ key: "price", ...priceRow })] : []),
      ...sec.rows.map(([label, values, strong]) => row({ key: sec.title + label, label, values, strong })),
    ]);

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_30px_70px_-35px_rgba(43,57,144,0.35)]">
      <div className="border-b border-line bg-canvas px-5 py-3 text-[12.5px] text-ink-mute">{set.legend}</div>
      <div className="max-w-full overflow-x-auto overscroll-x-contain">
        <table className="w-full table-fixed border-collapse" style={{ minWidth: minW }}>
          {cols}
          <thead>
            <tr className="bg-[#14193d] text-white">
              <th scope="col" className="sticky left-0 z-[2] bg-[#14193d] px-5 py-4 text-left text-[13px] font-bold uppercase tracking-[0.1em]">
                Package
              </th>
              {set.plans.map((p, i) => (
                <th key={p.id} scope="col" className={`${cellPad} py-4 text-center ${headCls(i)}`}>
                  <span className={`block font-extrabold ${n > 6 ? "text-[13.5px]" : "text-[15px]"}`}>{p.name}</span>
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
            {pricingSection && [
              sectionRow("Pricing & Payment Options", 1),
              ...[priceRow, ...instalmentRows].map((r) => row({ key: r.label, ...r })),
            ]}
            {rowsFor(openSections, 0)}
          </tbody>
        </table>
      </div>

      {lockedSections.length > 0 && (
        <div className="relative h-[420px] overflow-hidden border-t border-line">
          {/* blurred preview of the locked sections */}
          <div aria-hidden="true" className="pointer-events-none select-none blur-[6px]">
            <table className="w-full table-fixed border-collapse" style={{ minWidth: minW }}>
              {cols}
              <tbody>{rowsFor(lockedSections, OPEN_SECTIONS)}</tbody>
            </table>
          </div>

          <div className="absolute inset-0 grid place-items-center bg-gradient-to-b from-white/20 via-white/60 to-white px-5">
            <div className="max-w-md rounded-3xl border border-line bg-white/90 p-7 text-center shadow-[0_30px_70px_-30px_rgba(43,57,144,0.5)] backdrop-blur-sm">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 via-plum-600 to-accent-500 text-white shadow-lg">
                <Lock className="size-6" />
              </span>
              <h3 className="mt-5 text-[20px] font-extrabold leading-tight text-ink">See the Full Comparison</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
                {lockedSections.length} more {lockedSections.length === 1 ? "section" : "sections"} · {lockedRows} deliverables.
                Share your details to unlock every line of the {set.title} comparison.
              </p>
              <button
                type="button"
                onClick={onUnlock}
                className="group mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-600 via-plum-600 to-accent-500 px-7 py-3.5 text-[15px] font-semibold text-white shadow-[0_14px_34px_-12px_rgba(224,69,154,0.6)] transition-all duration-300 hover:-translate-y-0.5"
              >
                <Unlock className="size-4" />
                Unlock Now
              </button>
            </div>
          </div>
        </div>
      )}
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
const UNLOCK_KEY = "ctm-packages-unlocked";
const UNLOCK_EVENT = "ctm-packages-unlock";

// Remember the unlock on this browser (localStorage), safe for server rendering
const subscribeUnlock = (cb) => {
  window.addEventListener("storage", cb);
  window.addEventListener(UNLOCK_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(UNLOCK_EVENT, cb);
  };
};
const readUnlock = () => {
  try {
    return localStorage.getItem(UNLOCK_KEY) === "1";
  } catch {
    return false;
  }
};

/* sets = package families from the admin panel (/admin/packages) */
export default function PricingPlans({ sets, setIndex, setSetIndex }) {
  const set = sets[setIndex] || sets[0];
  const stored = useSyncExternalStore(subscribeUnlock, readUnlock, () => false);
  const [justUnlocked, setJustUnlocked] = useState(false); // fallback if storage is blocked
  const unlocked = SHOW_PRICING || stored || justUnlocked; // catalogue mode = full table open
  const [payment, setPayment] = useState("annual");

  const pickSet = (i) => {
    setSetIndex(i);
    scrollToId("plans");
  };
  // Popup: { plan: null } = unlock the table, { plan } = quote for that plan
  const [form, setForm] = useState(null);

  const handleUnlocked = () => {
    try {
      localStorage.setItem(UNLOCK_KEY, "1");
    } catch {}
    setJustUnlocked(true);
    window.dispatchEvent(new Event(UNLOCK_EVENT));
  };

  return (
    <>
      {SHOW_PRICING && <QuickPick sets={sets} onPick={pickSet} />}

      {/* ============ PLANS ============ */}
      <section id="plans" className="relative overflow-hidden bg-canvas py-20 lg:py-24">
        <div className="pointer-events-none absolute -left-40 top-20 size-[430px] rounded-full bg-aqua-400/16 blur-[135px]" />
        <div className="pointer-events-none absolute -right-40 bottom-1/3 size-[430px] rounded-full bg-accent-400/16 blur-[135px]" />

        <div className="container-x relative z-10">
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow Icon={Sparkles}>{SHOW_PRICING ? "Packages & Fee" : "Our Packages"}</Eyebrow>
            <h2 className="mt-6 text-[32px] font-extrabold leading-[1.1] tracking-tight text-ink sm:text-[44px]">
              Choose the Plan That <span className="grad-text-anim">Matches Your Ambition</span>
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
              {SHOW_PRICING
                ? "All prices in INR, excluding GST. 360° and Social Media plans can also be split into instalments."
                : `${["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"][sets.length] || sets.length} package ${sets.length === 1 ? "family" : "families"}, every deliverable clearly listed. Pick a plan and get a quote tailored to your business.`}
            </p>
          </div>

          <div className="mt-10 flex flex-col items-center gap-4">
            <SetTabs sets={sets} setIndex={setIndex} onChange={setSetIndex} />
            {SHOW_PRICING &&
              (set.instalments ? (
                <PaymentToggle payment={payment} onChange={setPayment} />
              ) : (
                <p className="rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-ink-soft ring-1 ring-line">
                  {set.oneTime ? "One-time prices · GST applicable" : "Annual plans · GST applicable"}
                </p>
              ))}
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
              {/* 6+ plans in one row get too narrow → 3 per row (2 rows); up to 5 plans stay in a single row on desktop */}
              <div
                className={`mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${
                  cardPlans(set).length > 5 ? "xl:gap-7" : "xl:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] xl:gap-4"
                }`}
              >
                {cardPlans(set).map((p, i) => (
                  <PlanCard key={p.id} set={set} plan={p} index={i} payment={payment} roomy={cardPlans(set).length > 5} onQuote={(plan) => setForm({ plan })} />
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
            <SetTabs sets={sets} setIndex={setIndex} onChange={setSetIndex} />
          </div>

          <div className="mt-10">
            <CompareTable set={set} unlocked={unlocked} onUnlock={() => setForm({ plan: null })} />
            <p className="mt-3 text-center text-[12px] text-ink-mute lg:hidden">Swipe the table sideways to see all plans →</p>
            <Notes set={set} />
          </div>
        </div>
      </section>

      <UnlockModal
        open={form !== null}
        onClose={() => setForm(null)}
        plan={form?.plan || null}
        onUnlocked={handleUnlocked}
        context={set.title}
      />
    </>
  );
}
