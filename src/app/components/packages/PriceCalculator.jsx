"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowRight, Calculator, Check, Info, Megaphone, Receipt } from "lucide-react";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { GST_RATE, PACKAGE_SETS, PAYMENT_OPTIONS, inr, instalment, yearlyTotal } from "@/app/data/packages";
import { SET_ICONS } from "./PricingPlans";

const WHATSAPP_NUMBER = "919266612221";
const AD_STEPS = [0, 15000, 30000, 50000, 100000];
const AD_MAX = 300000;

/* ---------- small building blocks ---------- */
function Step({ no, title, hint, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5 }}
      className="rounded-3xl border border-line bg-white p-5 sm:p-7"
    >
      <div className="flex items-start gap-3.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-600 to-plum-600 text-[13px] font-extrabold text-white">
          {no}
        </span>
        <div>
          <h3 className="text-[17px] font-extrabold leading-tight text-ink">{title}</h3>
          {hint && <p className="mt-1 text-[13px] text-ink-mute">{hint}</p>}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </motion.div>
  );
}

function Choice({ active, onClick, children, className = "" }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`relative rounded-2xl border-[1.5px] p-4 text-left transition-all duration-200 ${
        active
          ? "border-brand-500 bg-brand-50/70 shadow-[0_12px_30px_-16px_rgba(43,57,144,0.55)]"
          : "border-line bg-white hover:border-brand-200 hover:bg-canvas"
      } ${className}`}
    >
      <span
        className={`absolute right-3 top-3 grid size-5 place-items-center rounded-full border-[1.5px] transition ${
          active ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white"
        }`}
      >
        {active && <Check className="size-3" strokeWidth={3.5} />}
      </span>
      {children}
    </button>
  );
}

function Line({ label, value, muted, strong, accent }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5">
      <span className={`text-[13.5px] ${muted ? "text-white/50" : "text-white/75"}`}>{label}</span>
      <span
        className={`shrink-0 text-right tabular-nums ${
          strong ? "text-[15px] font-extrabold text-white" : accent ? "text-[13.5px] font-bold text-aqua-300" : "text-[13.5px] font-semibold text-white"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

/* ================= CALCULATOR ================= */
export default function PriceCalculator({ calc, setCalc }) {
  const set = PACKAGE_SETS[calc.setIndex];
  const plan = set.plans.find((p) => p.id === calc.planId) || set.plans[0];
  // SEO packages are annual-only
  const opt = set.instalments ? PAYMENT_OPTIONS.find((o) => o.id === calc.payment) : PAYMENT_OPTIONS[0];
  const isSocial = set.id === "social-media";
  const hasAds = set.id === "digital-360" || isSocial;
  let stepNo = 0;
  const next = () => String(++stepNo);

  const update = (patch) => setCalc((c) => ({ ...c, ...patch }));
  const pickSet = (i) => {
    const s = PACKAGE_SETS[i];
    update({ setIndex: i, planId: s.featured });
  };

  /* ---------- numbers ---------- */
  const base = plan.annual;
  const premium = base * opt.premium;
  const packageYear = yearlyTotal(base, opt);
  const gst = calc.gst ? packageYear * GST_RATE : 0;
  const totalYear = packageYear + gst;
  const perInstalment = instalment(base, opt) * (calc.gst ? 1 + GST_RATE : 1);

  const ad = hasAds ? calc.adBudget : 0;
  const adFeeRate = isSocial ? plan.adFee : null;
  const adFeeMonth = isSocial ? ad * adFeeRate : 0;
  const adCap = !isSocial ? plan.adCap : null;
  const overCap = !isSocial && ad > 0 && (adCap === null || ad > adCap);

  const waText = encodeURIComponent(
    [
      "Hi Cybertricks Media, I'd like a quote for:",
      `• ${set.title} — ${plan.name}`,
      set.instalments
        ? `• Payment: ${opt.label} (${opt.count} × ${inr(instalment(base, opt))} + GST)`
        : null,
      `• Package fee / year: ${inr(packageYear)} + GST`,
      ad > 0 ? `• Monthly ad budget: ${inr(ad)}` : null,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return (
    <section id="calculator" className="relative overflow-hidden bg-canvas py-20 lg:py-24">
      <div className="pointer-events-none absolute -left-40 top-1/4 size-[430px] rounded-full bg-aqua-400/16 blur-[135px]" />
      <div className="pointer-events-none absolute -right-40 bottom-1/4 size-[430px] rounded-full bg-accent-400/16 blur-[135px]" />

      <div className="container-x relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-brand-200 bg-white px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-brand-600">
            <Calculator className="size-3.5" />
            Free · No sign-up · INR
          </span>
          <h2 className="mt-6 text-[32px] font-extrabold leading-[1.1] tracking-tight text-ink sm:text-[44px]">
            Instant <span className="grad-text-anim">Price Calculator</span>
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
            Pick a package, choose how you want to pay and add your ad budget — your estimate updates live.
          </p>
        </div>

        <div className="mt-12 grid items-start gap-6 lg:grid-cols-[1.35fr_1fr] lg:gap-8">
          {/* ============ INPUTS ============ */}
          <div className="space-y-5">
            {/* 1. package family */}
            <Step no={next()} title="Choose a package family">
              <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
                {PACKAGE_SETS.map((s, i) => {
                  const Icon = SET_ICONS[s.id];
                  return (
                    <Choice key={s.id} active={i === calc.setIndex} onClick={() => pickSet(i)}>
                      <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-aqua-500 to-brand-600 text-white">
                        <Icon className="size-4.5" />
                      </span>
                      <span className="mt-3 block pr-6 text-[14.5px] font-bold leading-snug text-ink">{s.title}</span>
                      <span className="mt-1 block text-[12.5px] text-ink-mute">
                        {s.plans.length} plans · from {inr(Math.min(...s.plans.map((p) => p.annual)))} / year
                      </span>
                    </Choice>
                  );
                })}
              </div>
            </Step>

            {/* 2. plan */}
            <Step no={next()} title="Pick your plan" hint="Annual base fee, excluding GST">
              <div role="radiogroup" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {set.plans.map((p) => (
                  <Choice key={p.id} active={p.id === plan.id} onClick={() => update({ planId: p.id })}>
                    <span className="flex items-center gap-2 pr-6 text-[15px] font-bold text-ink">
                      {p.name}
                    </span>
                    <span className="mt-1 block text-[17px] font-extrabold text-brand-700">{inr(p.annual)}</span>
                    <span className="mt-1 block text-[12px] leading-snug text-ink-mute">{p.summary}</span>
                    {set.featured === p.id && (
                      <span className="mt-2 inline-block rounded-full bg-accent-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent-600">
                        Recommended
                      </span>
                    )}
                  </Choice>
                ))}
              </div>
            </Step>

            {/* 3. payment (only packages that allow instalments) */}
            {set.instalments && (
            <Step no={next()} title="How would you like to pay?" hint="Instalments carry a premium on the annual base fee">
              <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
                {PAYMENT_OPTIONS.map((o) => (
                  <Choice key={o.id} active={o.id === opt.id} onClick={() => update({ payment: o.id })}>
                    <span className="flex items-center gap-2 pr-6">
                      <span className="text-[14.5px] font-bold text-ink">{o.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold ${
                          o.premium === 0 ? "bg-aqua-100 text-aqua-700" : "bg-accent-50 text-accent-600"
                        }`}
                      >
                        {o.premium === 0 ? "No premium" : `+${Math.round(o.premium * 100)}%`}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-[16px] font-extrabold text-brand-700">
                      {inr(instalment(base, o))}
                      <span className="text-[12px] font-semibold text-ink-mute"> {o.short}</span>
                    </span>
                    <span className="mt-0.5 block text-[12px] text-ink-mute">
                      {o.count === 1 ? "1 payment" : `${o.count} instalments`} · {inr(yearlyTotal(base, o))} / year
                    </span>
                  </Choice>
                ))}
              </div>
            </Step>
            )}

            {/* 4. ad budget (360° and Social Media only) */}
            {hasAds && (
            <Step
              no={next()}
              title="Monthly ad budget (optional)"
              hint="Paid directly to Meta / Google etc. — not part of the package fee"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-plum-600 to-accent-500 text-white">
                  <Megaphone className="size-4" />
                </span>
                <div className="relative flex-1">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[15px] font-bold text-ink-mute">₹</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={1000}
                    value={ad || ""}
                    placeholder="0"
                    onChange={(e) => update({ adBudget: Math.max(0, Math.min(10000000, Number(e.target.value) || 0)) })}
                    aria-label="Monthly ad budget in rupees"
                    className="w-full rounded-xl border border-line bg-canvas py-3 pl-9 pr-4 text-[16px] font-bold text-ink outline-none transition focus:border-brand-400 focus:bg-white"
                  />
                </div>
                <span className="shrink-0 text-[13px] font-semibold text-ink-mute">/ month</span>
              </div>

              <input
                type="range"
                min={0}
                max={AD_MAX}
                step={5000}
                value={Math.min(ad, AD_MAX)}
                onChange={(e) => update({ adBudget: Number(e.target.value) })}
                aria-label="Monthly ad budget slider"
                className="mt-5 w-full accent-[#7c3aed]"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {AD_STEPS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => update({ adBudget: v })}
                    className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
                      ad === v ? "border-brand-500 bg-brand-50 text-brand-700" : "border-line text-ink-soft hover:border-brand-200"
                    }`}
                  >
                    {v === 0 ? "No ads" : inr(v)}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-canvas p-3.5 text-[12.5px] leading-relaxed text-ink-soft">
                <Info className="mt-0.5 size-4 shrink-0 text-brand-500" />
                {isSocial ? (
                  <span>
                    Ad management fee for <b>{plan.name}</b>:{" "}
                    <b>{adFeeRate === 0 ? "Nil" : `${Math.round(adFeeRate * 100)}% of ad budget`}</b>. Sponsored
                    advertising budgets are extra.
                  </span>
                ) : adCap === null ? (
                  <span>
                    Paid campaigns are not part of the <b>{plan.name}</b> plan. Initiator and above manage paid campaigns.
                  </span>
                ) : (
                  <span>
                    <b>{plan.name}</b> manages a monthly ad spend of up to <b>{inr(adCap)}</b> (client pays separately).
                  </span>
                )}
              </div>
              {overCap && (
                <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-accent-200 bg-accent-50 p-3.5 text-[12.5px] leading-relaxed text-accent-700">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>
                    {adCap === null
                      ? "Choose Initiator or above to include paid campaign management."
                      : `This budget is above the ${plan.name} cap of ${inr(adCap)} / month — pick a higher plan or talk to us for a custom scope.`}
                  </span>
                </div>
              )}
            </Step>
            )}

            {/* 5. GST */}
            <Step no={next()} title="Show prices with GST?">
              <button
                type="button"
                role="switch"
                aria-checked={calc.gst}
                onClick={() => update({ gst: !calc.gst })}
                className="flex w-full items-center justify-between gap-4 rounded-2xl border border-line bg-canvas px-4 py-3.5 text-left"
              >
                <span>
                  <span className="block text-[14px] font-bold text-ink">Include GST @ 18%</span>
                  <span className="block text-[12.5px] text-ink-mute">Package prices exclude GST; turn on to see the invoice total.</span>
                </span>
                <span
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                    calc.gst ? "bg-gradient-to-r from-brand-600 to-plum-600" : "bg-line"
                  }`}
                >
                  <motion.span
                    layout
                    transition={{ type: "spring", stiffness: 500, damping: 32 }}
                    className={`absolute top-1 size-5 rounded-full bg-white shadow ${calc.gst ? "right-1" : "left-1"}`}
                  />
                </span>
              </button>
            </Step>
          </div>

          {/* ============ SUMMARY ============ */}
          <aside className="lg:sticky lg:top-28">
            <div
              className="relative overflow-hidden rounded-3xl p-6 text-white shadow-[0_35px_80px_-30px_rgba(36,27,82,0.8)] sm:p-7"
              style={{ background: "linear-gradient(150deg, #0e1230 0%, #1a2152 45%, #2e1a48 100%)" }}
            >
              <div className="pointer-events-none absolute -right-20 -top-20 size-[260px] rounded-full bg-accent-500/25 blur-[90px]" />
              <div className="pointer-events-none absolute -bottom-24 -left-16 size-[260px] rounded-full bg-aqua-500/20 blur-[90px]" />

              <div className="relative">
                <div className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-aqua-300">
                  <Receipt className="size-3.5" />
                  Your estimate
                </div>
                <p className="mt-3 text-[13px] text-white/60">{set.title}</p>
                <p className="text-[22px] font-extrabold leading-tight">{plan.name} Plan</p>

                {/* headline */}
                <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                  <p className="text-[12.5px] text-white/60">
                    You pay {opt.count === 1 ? "once a year" : `${opt.count} × per ${opt.per}`}
                  </p>
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={`${plan.id}-${opt.id}-${calc.gst}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="mt-1 text-[34px] font-extrabold leading-none tracking-tight tabular-nums"
                    >
                      {inr(perInstalment)}
                      <span className="ml-1.5 text-[14px] font-semibold text-white/55">{opt.short}</span>
                    </motion.p>
                  </AnimatePresence>
                  <p className="mt-2 text-[12px] text-white/50">{calc.gst ? "Including 18% GST" : "Excluding GST"}</p>
                </div>

                {/* breakdown */}
                <div className="mt-5 divide-y divide-white/10">
                  <div className="pb-2">
                    <Line label="Annual base fee" value={inr(base)} />
                    {set.instalments && (
                      <Line
                        label={`Payment premium (${opt.premium === 0 ? "none" : `+${Math.round(opt.premium * 100)}%`})`}
                        value={premium === 0 ? "₹0" : `+ ${inr(premium)}`}
                        muted
                      />
                    )}
                    <Line label="Package fee / year" value={inr(packageYear)} />
                    {calc.gst && <Line label="GST @ 18%" value={`+ ${inr(gst)}`} muted />}
                  </div>
                  <div className="py-2">
                    <Line label={calc.gst ? "Total / year (incl. GST)" : "Total / year (excl. GST)"} value={inr(totalYear)} strong />
                  </div>
                  {ad > 0 && (
                    <div className="pt-2">
                      <Line label="Ad budget / month (paid to platforms)" value={inr(ad)} />
                      {isSocial && (
                        <Line
                          label={`Ad management fee (${adFeeRate === 0 ? "Nil" : `${Math.round(adFeeRate * 100)}%`}) / month`}
                          value={adFeeRate === 0 ? "₹0" : `${inr(adFeeMonth)} + GST`}
                          accent
                        />
                      )}
                      <Line label="Ad spend / year" value={inr(ad * 12)} muted />
                    </div>
                  )}
                </div>

                {/* what's included */}
                <div className="mt-5 rounded-2xl bg-white/[0.05] p-4">
                  <p className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-white/50">Key deliverables</p>
                  <ul className="mt-3 space-y-2">
                    {plan.highlights.slice(0, 5).map((h) => (
                      <li key={h} className="flex items-start gap-2 text-[13px] leading-snug text-white/80">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-aqua-300" strokeWidth={3} />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-aqua-500 via-plum-500 to-accent-500 px-6 py-3.5 text-[14.5px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5"
                >
                  <FontAwesomeIcon icon={faWhatsapp} className="h-4 w-4" />
                  Send my estimate
                </a>
                <Link
                  href="/contact-us"
                  className="mt-3 flex items-center justify-center gap-2 rounded-full border-[1.5px] border-white/25 px-6 py-3 text-[14px] font-semibold text-white transition hover:bg-white/10"
                >
                  Get a detailed quote
                  <ArrowRight className="size-4" />
                </Link>
                <p className="mt-4 text-center text-[11.5px] leading-relaxed text-white/45">
                  Estimates are indicative. Final pricing is confirmed after a requirements call. Instalments are
                  subject to approval and paid in advance.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
