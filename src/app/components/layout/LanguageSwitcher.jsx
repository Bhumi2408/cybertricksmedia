"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Languages } from "lucide-react";

/* Site-wide language switcher, powered by the Google Translate website widget.
   - The widget itself is hidden; this component is the visible dropdown.
   - The chosen language is stored in Google's "googtrans" cookie, so it stays
     the same on every page and on the next visit.
   - Flags live in /public/flags (from flagcdn.com) so they look the same on
     every device (Windows doesn't draw flag emojis). */
export const LANGUAGES = [
  { code: "en", name: "English", native: "English", flag: "gb" },
  { code: "hi", name: "Hindi", native: "हिन्दी", flag: "in" },
  { code: "de", name: "German", native: "Deutsch", flag: "de" },
  { code: "fr", name: "French", native: "Français", flag: "fr" },
  { code: "it", name: "Italian", native: "Italiano", flag: "it" },
  { code: "ar", name: "Arabic", native: "العربية", flag: "sa" },
  { code: "es", name: "Spanish", native: "Español", flag: "es" },
  { code: "ja", name: "Japanese", native: "日本語", flag: "jp" },
  { code: "zh-CN", name: "Chinese", native: "中文", flag: "cn" },
  { code: "th", name: "Thai", native: "ไทย", flag: "th" },
  { code: "ru", name: "Russian", native: "Русский", flag: "ru" },
  { code: "pt", name: "Portuguese", native: "Português", flag: "pt" },
  { code: "tr", name: "Turkish", native: "Türkçe", flag: "tr" },
  { code: "iw", name: "Hebrew", native: "עברית", flag: "il" },
];

const SCRIPT_ID = "google-translate-script";
const ELEMENT_ID = "google_translate_element";

/* ---------- cookie helpers ---------- */
function readLang() {
  const m = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (!m) return "en";
  const code = decodeURIComponent(m[1]).split("/").pop();
  return LANGUAGES.some((l) => l.code === code) ? code : "en";
}

function writeCookie(value) {
  const expire = value ? "" : "; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  const v = value || "";
  document.cookie = `googtrans=${v}; path=/${expire}`;
  const host = window.location.hostname;
  if (host.includes(".")) {
    const root = host.replace(/^www\./, "");
    document.cookie = `googtrans=${v}; path=/; domain=.${root}${expire}`;
    document.cookie = `googtrans=${v}; path=/; domain=${host}${expire}`;
  }
}

/* Google Translate swaps text nodes for <font> tags. When React later tries to
   remove/insert one of the original nodes it would crash, so make those two
   DOM calls tolerant. Runs once. */
function patchDomForTranslate() {
  if (typeof Node !== "function" || Node.prototype.__gtPatched) return;
  Node.prototype.__gtPatched = true;

  const removeChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function (child) {
    if (child.parentNode !== this) return child;
    return removeChild.apply(this, arguments);
  };

  const insertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function (newNode, ref) {
    if (ref && ref.parentNode !== this) return newNode;
    return insertBefore.apply(this, arguments);
  };
}

function loadGoogleTranslate() {
  if (document.getElementById(SCRIPT_ID)) return;

  window.googleTranslateElementInit = () => {
    if (!window.google?.translate?.TranslateElement) return;
    new window.google.translate.TranslateElement(
      {
        pageLanguage: "en",
        includedLanguages: LANGUAGES.map((l) => l.code).join(","),
        autoDisplay: false,
      },
      ELEMENT_ID,
    );
  };

  const s = document.createElement("script");
  s.id = SCRIPT_ID;
  s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  s.async = true;
  document.body.appendChild(s);
}

export default function LanguageSwitcher({ className = "" }) {
  const [lang, setLang] = useState("en");
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    setLang(readLang());
    patchDomForTranslate();
    loadGoogleTranslate();
  }, []);

  // close on outside click / Esc
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (code) => {
    setOpen(false);
    if (code === lang) return;
    setLang(code);

    if (code === "en") {
      // back to the original English page
      writeCookie(null);
      window.location.reload();
      return;
    }

    writeCookie(`/en/${code}`);
    const combo = document.querySelector(".goog-te-combo");
    if (combo) {
      combo.value = code;
      combo.dispatchEvent(new Event("change"));
    } else {
      window.location.reload();
    }
  };

  const current = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  return (
    <div ref={boxRef} className={`notranslate relative ${className}`} translate="no">
      {/* hidden Google widget (it only provides the translation engine) */}
      <div id={ELEMENT_ID} aria-hidden="true" className="pointer-events-none fixed -left-[9999px] top-0 h-0 w-0 overflow-hidden" />

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${current.name}`}
        className="flex h-11 items-center gap-1.5 rounded-full border border-line bg-white pl-2.5 pr-2 sm:gap-2 text-[13px] font-semibold text-ink transition hover:border-accent-300 sm:pr-3"
      >
        <img
          src={`/flags/${current.flag}.png`}
          alt=""
          width={24}
          height={16}
          className="h-4 w-6 rounded-[3px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
        />
        <span className="hidden uppercase sm:inline">{current.code === "zh-CN" ? "ZH" : current.code === "iw" ? "HE" : current.code}</span>
        <ChevronDown className={`size-3.5 text-ink-soft transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute right-0 top-full z-[60] mt-2 w-[240px] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_24px_60px_-18px_rgba(43,57,144,0.35)]"
          >
            <div className="flex items-center gap-2 border-b border-line px-4 py-3 text-[11.5px] font-bold uppercase tracking-[0.14em] text-brand-600">
              <Languages className="size-3.5" />
              Select Language
            </div>
            <ul role="listbox" data-lenis-prevent className="max-h-[min(420px,65vh)] overflow-y-auto overscroll-contain p-1.5">
              {LANGUAGES.map((l) => {
                const active = l.code === lang;
                return (
                  <li key={l.code}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => choose(l.code)}
                      className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition ${
                        active ? "bg-brand-50" : "hover:bg-canvas"
                      }`}
                    >
                      <img
                        src={`/flags/${l.flag}.png`}
                        alt=""
                        width={28}
                        height={19}
                        loading="lazy"
                        className="h-[19px] w-7 shrink-0 rounded-[3px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
                      />
                      <span className="flex-1 leading-tight">
                        <span className={`block text-[13.5px] font-semibold ${active ? "text-brand-600" : "text-ink"}`}>
                          {l.name}
                        </span>
                        {l.native !== l.name && (
                          <span className="block text-[11.5px] text-ink-mute">{l.native}</span>
                        )}
                      </span>
                      {active && <Check className="size-4 text-brand-600" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
