"use client";

import { useState } from "react";
import { ChevronDown, Plus } from "lucide-react";
import IconPicker from "./IconPicker";
import { Button, Field, MediaInput, NumberInput, RowControls, StringList, TextArea, TextInput, Toggle, move, removeAt, replaceAt } from "./ui";

/*
 * Generic form for nested page data (service pages etc.).
 * Renders text / number / yes-no / image fields, lists of texts, and lists of blocks
 * with add / remove / reorder — no JSON editing needed.
 */

/* Friendly names for the short keys used in the data files */
export const LABELS = {
  slug: "URL",
  parent: "Parent category",
  eyebrow: "Page name",
  title: "Title",
  titleAccent: "Title — coloured part",
  intro: "Intro text",
  banner: "Banner image",
  gradient: "Colour gradient",
  fa: "Brand logo",
  icon: "Icon",
  heroChips: "Banner floating labels",
  text: "Text",
  seo: "SEO",
  description: "Description",
  keywords: "Keywords",
  ogImage: "Social share image",
  stats: "Stats",
  v: "Value",
  l: "Label",
  highlights: "Highlights",
  groups: "Service groups",
  items: "Services",
  t: "Title",
  d: "Description",
  ai: "Show “AI” badge",
  process: "Process steps",
  n: "Step number",
  faqs: "FAQs",
  q: "Question",
  a: "Answer",
  values: "Why choose us",
  subs: "Sub-services",
  name: "Name",
  href: "Link",
  desc: "Description",
  tags: "Tags",
  label: "Label",
};

const HINTS = {
  gradient: "Tailwind colour classes, e.g. from-brand-600 to-plum-600",
  fa: "Optional — if a logo is chosen it is shown instead of the icon",
  icon: "Click to choose — search by name (tv, map, star…)",
  href: "e.g. /facebook-marketing",
  slug: "Can't be changed here",
};

/* Shape of a new block when a list is empty / for optional keys */
export const TEMPLATES = {
  stats: { v: "", l: "" },
  highlights: { icon: "Sparkles", t: "", d: "" },
  groups: { title: "", icon: "Sparkles", items: [] },
  items: { t: "", d: "", ai: false },
  process: { n: "", t: "", d: "" },
  faqs: { q: "", a: "" },
  values: { icon: "Sparkles", t: "", d: "" },
  subs: { name: "", icon: "Sparkles", href: "", desc: "", tags: [] },
  heroChips: { text: "", icon: "Sparkles" },
};

const MEDIA_KEYS = /^(banner|image|img|poster|logo|ogImage|thumbnail|photo|video|src|bg|background)$/i;
const LONG_KEYS = /^(intro|d|desc|description|a|answer|summary|text|content|body)$/i;

export const humanize = (key) =>
  LABELS[key] ||
  String(key)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());

const blankLike = (v) => {
  if (Array.isArray(v)) return [];
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blankLike(x)]));
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return false;
  return "";
};

const itemTitle = (it, i) => {
  if (it && typeof it === "object") {
    const t = it.t || it.title || it.name || it.q || it.label || it.l || it.v;
    if (t) return String(t);
  }
  return `Item ${i + 1}`;
};

/* ---------- one value ---------- */
export function ValueField({ name, value, onChange, readOnly }) {
  const label = humanize(name);
  const hint = HINTS[name];

  if (typeof value === "boolean") return <Toggle checked={value} onChange={onChange} label={label} />;
  if (typeof value === "number")
    return (
      <Field label={label} hint={hint}>
        <NumberInput value={value} onChange={onChange} />
      </Field>
    );
  if (Array.isArray(value)) return <ArrayField name={name} value={value} onChange={onChange} />;
  if (value && typeof value === "object")
    return (
      <Field label={label}>
        <div className="rounded-xl border border-line bg-canvas/40 p-3">
          <ObjectFields value={value} onChange={onChange} templateKey={name} />
        </div>
      </Field>
    );

  // text (null / undefined → empty)
  const str = value ?? "";
  if ((name === "icon" || name === "fa") && !readOnly)
    return (
      <Field label={label} hint={hint}>
        <IconPicker value={str} onChange={onChange} mode={name === "fa" ? "brands" : "all"} />
      </Field>
    );
  if (readOnly)
    return (
      <Field label={label} hint={hint}>
        <TextInput value={str} onChange={() => {}} disabled className="bg-canvas text-ink-mute" />
      </Field>
    );
  if (MEDIA_KEYS.test(name))
    return (
      <Field label={label} hint={hint}>
        <MediaInput value={str} onChange={onChange} accept={/video/i.test(name) ? "video" : "image"} />
      </Field>
    );
  if (LONG_KEYS.test(name) || str.length > 90)
    return (
      <Field label={label} hint={hint}>
        <TextArea value={str} onChange={onChange} rows={Math.min(8, Math.max(2, Math.ceil(str.length / 90)))} />
      </Field>
    );
  return (
    <Field label={label} hint={hint}>
      <TextInput value={str} onChange={onChange} />
    </Field>
  );
}

/* ---------- object: every key as a field (+ optional keys from the template) ---------- */
export function ObjectFields({ value, onChange, templateKey, skip = [], readOnlyKeys = [] }) {
  const tpl = TEMPLATES[templateKey] || {};
  const keys = [...new Set([...Object.keys(value), ...Object.keys(tpl)])].filter((k) => !skip.includes(k));
  const simple = keys.filter((k) => !Array.isArray(value[k] ?? tpl[k]) && typeof (value[k] ?? tpl[k]) !== "object");
  const complex = keys.filter((k) => !simple.includes(k));

  return (
    <div className="space-y-4">
      {simple.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {simple.map((k) => {
            const v = value[k] ?? tpl[k];
            const wide = typeof v === "string" && (LONG_KEYS.test(k) || MEDIA_KEYS.test(k) || v.length > 60);
            return (
              <div key={k} className={wide ? "sm:col-span-2" : ""}>
                <ValueField name={k} value={v} readOnly={readOnlyKeys.includes(k)} onChange={(nv) => onChange({ ...value, [k]: nv })} />
              </div>
            );
          })}
        </div>
      )}
      {complex.map((k) => (
        <ValueField key={k} name={k} value={value[k] ?? tpl[k]} onChange={(nv) => onChange({ ...value, [k]: nv })} />
      ))}
    </div>
  );
}

/* ---------- list ---------- */
export function ArrayField({ name, value, onChange, bare = false }) {
  const [open, setOpen] = useState(null);
  const label = humanize(name);
  const isTextList = value.length === 0 ? !TEMPLATES[name] : value.every((v) => typeof v === "string");

  const body = isTextList ? (
    <StringList value={value} onChange={onChange} multiline={value.some((s) => s.length > 90)} addLabel={`Add ${label.toLowerCase().replace(/s$/, "")}`} />
  ) : (
    <div className="space-y-2">
      {value.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className="overflow-hidden rounded-xl border border-line bg-white">
            <div className="flex items-center gap-2 px-3 py-2">
              <button type="button" onClick={() => setOpen(isOpen ? null : i)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                <ChevronDown className={`size-4 shrink-0 text-ink-mute transition ${isOpen ? "rotate-180" : ""}`} />
                <span className="truncate text-[13.5px] font-semibold text-ink">{itemTitle(it, i)}</span>
              </button>
              <RowControls
                index={i}
                length={value.length}
                onMove={(d) => {
                  onChange(move(value, i, d));
                  setOpen(null);
                }}
                onDuplicate={() => onChange([...value.slice(0, i + 1), JSON.parse(JSON.stringify(it)), ...value.slice(i + 1)])}
                onRemove={() => {
                  if (window.confirm(`Delete "${itemTitle(it, i)}"?`)) {
                    onChange(removeAt(value, i));
                    setOpen(null);
                  }
                }}
              />
            </div>
            {isOpen && (
              <div className="border-t border-line bg-canvas/40 p-3">
                {it && typeof it === "object" && !Array.isArray(it) ? (
                  <ObjectFields value={it} onChange={(nv) => onChange(replaceAt(value, i, nv))} templateKey={name} />
                ) : (
                  <ValueField name={name} value={it} onChange={(nv) => onChange(replaceAt(value, i, nv))} />
                )}
              </div>
            )}
          </div>
        );
      })}
      <Button
        size="sm"
        onClick={() => {
          const tpl = TEMPLATES[name] || (value.length ? blankLike(value[value.length - 1]) : "");
          onChange([...value, JSON.parse(JSON.stringify(tpl))]);
          setOpen(value.length);
        }}
      >
        <Plus className="size-3.5" /> Add
      </Button>
    </div>
  );

  if (bare) return body;
  return (
    <Field label={`${label} (${value.length})`}>
      <div className="rounded-xl border border-line bg-canvas/40 p-3">{body}</div>
    </Field>
  );
}
