"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { BRANDS, LUCIDE, SiteIcon } from "../../components/icons/siteIcons";

const LUCIDE_NAMES = Object.keys(LUCIDE).sort();
const BRAND_NAMES = Object.keys(BRANDS).sort();

/* "BarChart3" → "Bar Chart 3" (only for display / search) */
const pretty = (n) => n.replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());

/**
 * Visual icon chooser.
 *   mode="all"    → value is a lucide name ("Signpost") or a brand as "fa:instagram"
 *   mode="brands" → value is a bare brand key ("instagram"), "" = none   (for the old `fa` fields)
 */
export default function IconPicker({ value, onChange, mode = "all" }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const brandsOnly = mode === "brands";
  const current = value || "";
  const brandKey = brandsOnly ? current : current.startsWith("fa:") ? current.slice(3) : "";
  const label = !current ? "None" : brandKey ? `${pretty(brandKey)} (logo)` : pretty(current);

  const term = q.trim().toLowerCase().replace(/\s+/g, "");
  const match = (n) => !term || n.toLowerCase().includes(term) || pretty(n).toLowerCase().replace(/\s+/g, "").includes(term);
  const icons = useMemo(() => (brandsOnly ? [] : LUCIDE_NAMES.filter(match)), [term, brandsOnly]); // eslint-disable-line react-hooks/exhaustive-deps
  const brands = useMemo(() => BRAND_NAMES.filter(match), [term]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (v) => {
    onChange(v);
    setOpen(false);
    setQ("");
  };

  const cell = (key, v, node, title) => (
    <button
      key={key}
      type="button"
      title={title}
      onClick={() => pick(v)}
      className={`grid aspect-square place-items-center rounded-lg border text-ink-soft transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700 ${
        v === current ? "border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-200" : "border-line bg-white"
      }`}
    >
      {node}
    </button>
  );

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 w-full items-center gap-2.5 rounded-xl border border-line bg-white px-2.5 text-left text-[13.5px] text-ink hover:border-brand-300"
      >
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-brand-600 to-plum-600 text-white">
          {current ? (
            brandsOnly ? <SiteIcon fa={current} className="size-4" /> : <SiteIcon name={current} className="size-4" />
          ) : (
            <X className="size-3.5 opacity-70" />
          )}
        </span>
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <ChevronDown className="size-4 text-ink-mute" />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-1.5 w-[min(340px,85vw)] rounded-2xl border border-line bg-white p-3 shadow-xl">
          <div className="relative mb-2.5">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-ink-mute" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search icons… (e.g. tv, map, star)"
              className="h-9 w-full rounded-lg border border-line pl-8 pr-2 text-[13px] outline-none focus:border-brand-400"
            />
          </div>

          <div className="max-h-[300px] overflow-y-auto overscroll-contain pr-1">
            {brandsOnly && (
              <button type="button" onClick={() => pick("")} className="mb-2 w-full rounded-lg border border-line px-3 py-1.5 text-left text-[12.5px] text-ink-soft hover:bg-canvas">
                No logo (use the normal icon)
              </button>
            )}

            {icons.length > 0 && (
              <div className="grid grid-cols-7 gap-1.5">
                {icons.map((n) => cell(n, n, <SiteIcon name={n} className="size-[18px]" />, pretty(n)))}
              </div>
            )}

            {brands.length > 0 && (
              <>
                <p className="mb-1.5 mt-3 text-[11px] font-bold uppercase tracking-wide text-ink-mute">Brand logos</p>
                <div className="grid grid-cols-7 gap-1.5">
                  {brands.map((b) => cell(`fa-${b}`, brandsOnly ? b : `fa:${b}`, <SiteIcon fa={b} />, pretty(b)))}
                </div>
              </>
            )}

            {!icons.length && !brands.length && <p className="py-6 text-center text-[13px] text-ink-mute">No icon found</p>}
          </div>
        </div>
      )}
    </div>
  );
}
