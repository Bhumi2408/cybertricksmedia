"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { lockScroll } from "@/app/components/layout/scroll";
import { saveLead } from "@/app/lib/leads";
import { CheckCircle2, FileText, Loader2, Mail, Phone, Send, User, X } from "lucide-react";

const WEB3FORMS_ACCESS_KEY = "75064bc8-0384-4b3b-9da8-d29f46f65e7b";
const EMPTY = { name: "", email: "", phone: "" };

function Field({ Icon, label, error, inputRef, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold text-ink">{label}</span>
      <span
        className={`flex items-center gap-3 rounded-2xl border bg-white px-4 transition focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100 ${
          error ? "border-accent-400" : "border-line"
        }`}
      >
        <Icon className="size-4 shrink-0 text-ink-mute" />
        <input ref={inputRef} {...props} className="h-12 w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-mute/70" />
      </span>
      {error && <span className="mt-1 block text-[12px] font-medium text-accent-600">{error}</span>}
    </label>
  );
}

// plan = null → "Request Full Details" (comparison table); plan = {...} → "Get a Quote" for that plan.
// Submitting only sends the lead — the table stays locked and the sales team briefs the client.
export default function UnlockModal({ open, onClose, context, plan = null }) {
  const isQuote = Boolean(plan);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | done | error
  const firstInput = useRef(null);

  // Closing also resets the form state for next time
  const close = useCallback(() => {
    setStatus("idle");
    setErrors({});
    onClose();
  }, [onClose]);

  // Escape closes, page behind does not scroll, focus the first field
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const unlock = lockScroll();
    const t = setTimeout(() => firstInput.current?.focus(), 150);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlock();
      clearTimeout(t);
    };
  }, [open, close]);

  const update = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (form.name.trim().length < 2) er.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) er.email = "Please enter a valid email address.";
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) er.phone = "Please enter a valid phone number.";
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate() || status === "sending") return;
    setStatus("sending");
    // copy to Admin → Lead Inbox
    saveLead(isQuote ? "package-quote" : "package-unlock", {
      Name: form.name.trim(), Email: form.email.trim(), Phone: form.phone.trim(), "Package family": context, ...(isQuote && { Plan: plan.name }),
    });
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: isQuote
            ? `Quote Request: ${context} — ${plan.name} — ${form.name.trim()}`
            : `Package Details Request: ${context} — ${form.name.trim()}`,
          from_name: "Cybertricks Media Website",
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          package_family: context,
          ...(isQuote && { package_plan: plan.name }),
          message: isQuote
            ? `Requested a quote for "${plan.name}" (${context}) from the Our Packages page.`
            : `Requested the full package details for ${context} from the Our Packages page. The comparison table stays locked — please call and brief them.`,
          page: "/our-packages",
        }),
      });
      const result = await res.json();
      if (!result.success) throw new Error(result.message || "Submission failed");
      setStatus("done");
      setForm(EMPTY);
      setTimeout(close, 2600);
    } catch (err) {
      console.error("Unlock form error:", err);
      setStatus("error");
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="unlock-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-[#0e1230]/70 p-4 backdrop-blur-sm"
          onClick={close}
          data-lenis-prevent
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="unlock-title"
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-[28px] bg-white shadow-[0_40px_100px_-30px_rgba(14,18,48,0.7)]"
          >
            <div className="relative bg-gradient-to-r from-brand-700 via-plum-600 to-accent-500 px-7 pb-7 pt-8 text-white">
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-white/15 transition hover:bg-white/25"
              >
                <X className="size-4" />
              </button>
              <span className="grid size-12 place-items-center rounded-2xl bg-white/15">
                {isQuote ? <FileText className="size-5" /> : <Phone className="size-5" />}
              </span>
              <h3 id="unlock-title" className="mt-4 text-[22px] font-extrabold leading-tight">
                {isQuote ? "Get a Quote" : "Request Full Details"}
              </h3>
              {isQuote && (
                <p className="mt-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-[12.5px] font-semibold">
                  {context} · {plan.name}
                </p>
              )}
              <p className="mt-1.5 text-[14px] leading-relaxed text-white/75">
                {isQuote
                  ? "Share your details and our team will send you a tailored quote for this plan."
                  : "Share your details and our team will call you to explain everything included and help you pick the right plan."}
              </p>
            </div>

            {status === "done" ? (
              <div className="flex flex-col items-center px-7 py-10 text-center">
                <CheckCircle2 className="size-12 text-aqua-500" />
                <p className="mt-4 text-[18px] font-extrabold text-ink">Request Sent!</p>
                <p className="mt-1 text-[14px] text-ink-soft">
                  {isQuote
                    ? "Thank you — our team will contact you shortly with your quote."
                    : "Thank you — our team will contact you shortly with the full package details."}
                </p>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-4 px-7 py-7">
                <Field
                  inputRef={firstInput}
                  Icon={User}
                  label="Full name"
                  name="name"
                  autoComplete="name"
                  placeholder="Your name"
                  value={form.name}
                  onChange={update("name")}
                  error={errors.name}
                />
                <Field
                  Icon={Mail}
                  label="Email address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={update("email")}
                  error={errors.email}
                />
                <Field
                  Icon={Phone}
                  label="Phone number"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={update("phone")}
                  error={errors.phone}
                />

                {status === "error" && (
                  <p className="rounded-xl bg-accent-50 px-4 py-3 text-[13px] font-medium text-accent-600">
                    Something went wrong. Please check your connection and try again.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-600 via-plum-600 to-accent-500 px-6 py-4 text-[15px] font-semibold text-white shadow-[0_14px_34px_-12px_rgba(224,69,154,0.6)] transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-70"
                >
                  {status === "sending" ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  {status === "sending" ? "Sending…" : isQuote ? "Request My Quote" : "Request a Call"}
                </button>
                <p className="text-center text-[12px] text-ink-mute">We respect your privacy. No spam, ever.</p>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
