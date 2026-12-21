"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, BadgeCheck, Check, ChevronRight, Layers, ListChecks, TrendingUp } from "lucide-react";
// import { Calculator } from "lucide-react"; // for the price calculator button (hidden for now)
import { scrollToId } from "./utils";

const PARTICLES = [
  { top: "16%", left: "8%", color: "bg-aqua-400", dur: 18, dx: 40, dy: -30 },
  { top: "70%", left: "16%", color: "bg-accent-400", dur: 22, dx: -35, dy: 40 },
  { top: "26%", left: "88%", color: "bg-plum-400", dur: 20, dx: 45, dy: 35 },
  { top: "80%", left: "76%", color: "bg-aqua-300", dur: 24, dx: -40, dy: -35 },
  { top: "48%", left: "50%", color: "bg-accent-300", dur: 19, dx: 30, dy: 45 },
];

const CHIPS = [
  { Icon: Layers, label: "Packages", cls: "-left-2 top-6", d: 4.5, dir: -14, grad: "from-brand-600 to-plum-600" },
  { Icon: ListChecks, label: "Every Deliverable Listed", cls: "-right-2 top-[38%]", d: 5.5, dir: 16, grad: "from-plum-600 to-accent-500" },
  { Icon: TrendingUp, label: "Leads & Reach Targets", cls: "bottom-8 left-0", d: 5, dir: -12, grad: "from-aqua-500 to-brand-600" },
];

function BannerImage({ className }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/packages.webp"
      alt="Cybertricks Media packages and pricing"
      width={1100}
      height={733}
      className={className}
    />
  );
}

export default function PackagesBanner({ count }) {
  return (
    <section
      className="relative flex min-h-[520px] items-center overflow-hidden py-16 lg:min-h-[600px]"
      style={{
        background: "linear-gradient(140deg, #0e1230 0%, #1a2152 38%, #241b52 68%, #2e1a48 100%)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.2) 1px, transparent 1px)",
          backgroundSize: "30px 30px",
          maskImage: "radial-gradient(ellipse 80% 70% at 50% 40%, #000 30%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 50% 40%, #000 30%, transparent 100%)",
        }}
      />
      <div className="pointer-events-none absolute -left-40 top-0 size-[480px] rounded-full bg-aqua-500/16 blur-[150px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 size-[480px] rounded-full bg-accent-500/18 blur-[150px]" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {PARTICLES.map((p, i) => (
          <motion.span
            key={i}
            className={`absolute size-[5px] rounded-full ${p.color}`}
            style={{ top: p.top, left: p.left }}
            animate={{
              x: [0, p.dx, 0, -p.dx * 0.6, 0],
              y: [0, p.dy, -p.dy * 0.5, p.dy * 0.3, 0],
              opacity: [0.25, 0.9, 0.45, 0.85, 0.25],
              scale: [1, 1.7, 1.1, 1.5, 1],
            }}
            transition={{ duration: p.dur, repeat: Infinity, ease: "easeInOut", delay: i * 0.8 }}
          />
        ))}
      </div>

      <div className="container-x relative z-10">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          {/* LEFT */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-2 text-[13px] text-white/50"
            >
              <Link href="/" className="transition hover:text-aqua-300">
                Home
              </Link>
              <ChevronRight className="size-3.5" />
              <span className="text-white/85">Our Packages</span>
            </motion.div>

            <motion.span
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              className="mt-7 inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-aqua-300 backdrop-blur-sm"
            >
              <BadgeCheck className="size-3.5" />
              Marketing, SEO, Website &amp; AI Plans · Clear Deliverables
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.22 }}
              className="mt-6 text-[38px] font-extrabold leading-[1.06] tracking-tight text-white sm:text-[52px] lg:text-[56px]"
            >
              Our Packages.{" "}
              <span className="bg-gradient-to-r from-aqua-300 via-plum-300 to-accent-400 bg-clip-text text-transparent">
                Pick the Plan That Fits.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.34 }}
              className="mt-6 max-w-xl text-[16.5px] leading-relaxed text-white/60"
            >
              360° AI-enabled digital marketing, social media, national SEO, local SEO, website design &amp; development and AI services packages —
              every deliverable listed. Compare plans side by side and get a quote tailored to your business.
            </motion.p>

            {/* Mobile/tablet: banner image after the paragraph */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mx-auto mt-8 w-full max-w-[420px] lg:hidden"
            >
              <BannerImage className="h-auto w-full object-contain drop-shadow-[0_25px_50px_rgba(111,207,231,0.3)]" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.44 }}
              className="mt-9 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap"
            >
              <button
                type="button"
                onClick={() => scrollToId("plans")}
                className="group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-aqua-500 via-plum-500 to-accent-500 px-3 py-3.5 text-[14px] font-semibold sm:px-7 sm:py-4 sm:text-[15px] text-white shadow-[0_14px_34px_-12px_rgba(224,69,154,0.6)] transition-all duration-300 hover:-translate-y-0.5"
              >
                Explore Packages
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 max-[374px]:hidden" />
              </button>
              <button
                type="button"
                onClick={() => scrollToId("compare")}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-white/30 px-3 py-3.5 text-[14px] font-semibold sm:px-7 sm:py-4 sm:text-[15px] text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10"
              >
                <ListChecks className="size-4" />
                Compare Plans
              </button>
              {/* Price calculator hidden for now
              <button
                type="button"
                onClick={() => scrollToId("calculator")}
                className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-white/30 px-7 py-4 text-[15px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10"
              >
                <Calculator className="size-4" />
                Price Calculator
              </button>
              */}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.54 }}
              className="mt-8 flex flex-wrap items-center gap-2 sm:gap-2.5"
            >
              {/* short ones first so two fit on one line on mobile */}
              {["Flexible instalments", "GST invoice", "Every deliverable listed"].map((c, i) => (
                <motion.span
                  key={c}
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.8 }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.07] px-3 py-2 text-[12px] font-semibold sm:gap-2 sm:px-4 sm:text-[13px] text-white backdrop-blur-sm"
                >
                  <Check className="size-3.5 text-aqua-300" strokeWidth={3} />
                  {c}
                </motion.span>
              ))}
            </motion.div>
          </div>

          {/* RIGHT — IMAGE */}
          <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative hidden lg:block"
          >
            <div className="pointer-events-none absolute left-1/2 top-1/2 size-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-aqua-500/25 via-plum-500/20 to-accent-500/25 blur-[90px]" />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 42, repeat: Infinity, ease: "linear" }}
              className="pointer-events-none absolute left-1/2 top-1/2 size-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/10"
            />

            {CHIPS.map((c, i) => (
              <motion.div
                key={i}
                animate={{ y: [0, c.dir, 0] }}
                transition={{ duration: c.d, repeat: Infinity, ease: "easeInOut", delay: i * 0.6 }}
                className={`absolute z-20 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-xl ${c.cls}`}
              >
                <span className={`grid size-9 place-items-center rounded-xl bg-gradient-to-br ${c.grad} text-white`}>
                  <c.Icon className="size-4" />
                </span>
                <p className="text-[13px] font-bold text-white">{i === 0 && count ? `${count} Packages` : c.label}</p>
              </motion.div>
            ))}

            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 mx-auto w-full max-w-[560px]"
            >
              <BannerImage className="h-auto w-full object-contain drop-shadow-[0_25px_50px_rgba(111,207,231,0.3)]" />
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-aqua-400 via-plum-500 to-accent-500" />
    </section>
  );
}
