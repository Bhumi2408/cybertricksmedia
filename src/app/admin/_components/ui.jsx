"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, Copy, Film, ImageIcon, Loader2, Plus, Trash2, Upload, X } from "lucide-react";

/* ================= API ================= */
export async function api(path, { method = "GET", body, raw } = {}) {
  const res = await fetch(path, {
    method,
    headers: raw ? undefined : body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: raw ? body : body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  let data = {};
  try {
    data = await res.json();
  } catch {}
  if (res.status === 401 && typeof window !== "undefined") {
    // session expired → full reload to the login page
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/admin/login");
  }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export async function uploadFile(file) {
  const fd = new FormData();
  fd.append("file", file);
  return api("/api/admin/upload", { method: "POST", body: fd, raw: true });
}

/* ================= BASICS ================= */
const BTN = {
  primary:
    "bg-gradient-to-r from-brand-600 to-plum-600 text-white shadow-[0_10px_24px_-12px_rgba(43,57,144,0.7)] hover:brightness-110",
  ghost: "border border-line bg-white text-ink-soft hover:border-brand-300 hover:text-brand-700",
  danger: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
  subtle: "text-ink-soft hover:bg-canvas hover:text-brand-700",
};

export function Button({ variant = "ghost", size = "md", className = "", loading, children, ...props }) {
  const sz = size === "sm" ? "h-8 px-3 text-[12.5px]" : "h-10 px-4 text-[13.5px]";
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || loading}
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${sz} ${BTN[variant]} ${className}`}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

export function IconButton({ title, children, danger, ...props }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      {...props}
      className={`grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-white transition disabled:opacity-30 ${
        danger ? "text-red-500 hover:bg-red-50" : "text-ink-mute hover:border-brand-300 hover:text-brand-700"
      }`}
    >
      {children}
    </button>
  );
}

export function Card({ title, desc, actions, children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-[16px] font-extrabold text-ink">{title}</h2>}
            {desc && <p className="mt-1 text-[13px] text-ink-mute">{desc}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, hint, children, className = "" }) {
  return (
    <div className={`block ${className}`}>
      {label && <span className="mb-1.5 block text-[12.5px] font-semibold text-ink">{label}</span>}
      {children}
      {hint && <span className="mt-1 block text-[11.5px] text-ink-mute">{hint}</span>}
    </div>
  );
}

const INPUT =
  "w-full rounded-xl border border-line bg-white px-3 text-[14px] text-ink outline-none transition placeholder:text-ink-mute/60 focus:border-brand-400 focus:ring-4 focus:ring-brand-100";

export function TextInput({ value, onChange, className = "", ...props }) {
  return (
    <input
      {...props}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      className={`${INPUT} h-10 ${className}`}
    />
  );
}

export function NumberInput({ value, onChange, className = "", ...props }) {
  return (
    <input
      type="number"
      {...props}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
      className={`${INPUT} h-10 ${className}`}
    />
  );
}

export function TextArea({ value, onChange, rows = 3, className = "", ...props }) {
  return (
    <textarea
      {...props}
      rows={rows}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      className={`${INPUT} resize-y py-2.5 leading-relaxed ${className}`}
    />
  );
}

export function Select({ value, onChange, options, className = "", placeholder }) {
  return (
    <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={`${INPUT} h-10 ${className}`}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => {
        const v = typeof o === "string" ? o : o.value;
        const l = typeof o === "string" ? o : o.label;
        return (
          <option key={v} value={v}>
            {l}
          </option>
        );
      })}
    </select>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="inline-flex cursor-pointer select-none items-center gap-2.5">
      <span
        role="switch"
        aria-checked={Boolean(checked)}
        tabIndex={0}
        onClick={() => onChange(!checked)}
        onKeyDown={(e) => (e.key === " " || e.key === "Enter") && (e.preventDefault(), onChange(!checked))}
        className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-gradient-to-r from-brand-600 to-plum-600" : "bg-line"}`}
      >
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </span>
      {label && <span className="text-[13px] font-medium text-ink-soft">{label}</span>}
    </label>
  );
}

export function Badge({ children, tone = "neutral" }) {
  const t = {
    neutral: "bg-canvas text-ink-mute ring-line",
    brand: "bg-brand-50 text-brand-700 ring-brand-200",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    amber: "bg-amber-50 text-amber-700 ring-amber-200",
    red: "bg-red-50 text-red-600 ring-red-200",
  }[tone];
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${t}`}>{children}</span>;
}

/* ================= LIST HELPERS ================= */
export const move = (arr, i, dir) => {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};
export const replaceAt = (arr, i, v) => arr.map((x, k) => (k === i ? v : x));
export const removeAt = (arr, i) => arr.filter((_, k) => k !== i);

export function RowControls({ index, length, onMove, onRemove, onDuplicate }) {
  return (
    <div className="flex items-center gap-1">
      <IconButton title="Move up" disabled={index === 0} onClick={() => onMove(-1)}>
        <ArrowUp className="size-3.5" />
      </IconButton>
      <IconButton title="Move down" disabled={index === length - 1} onClick={() => onMove(1)}>
        <ArrowDown className="size-3.5" />
      </IconButton>
      {onDuplicate && (
        <IconButton title="Duplicate" onClick={onDuplicate}>
          <Copy className="size-3.5" />
        </IconButton>
      )}
      <IconButton title="Delete" danger onClick={onRemove}>
        <Trash2 className="size-3.5" />
      </IconButton>
    </div>
  );
}

/* Editable list of short texts (skills, keywords, highlights, notes…) */
export function StringList({ value = [], onChange, placeholder = "Type here…", addLabel = "Add", multiline = false }) {
  return (
    <div className="space-y-2">
      {value.map((s, i) => (
        <div key={i} className="flex items-start gap-2">
          {multiline ? (
            <TextArea value={s} onChange={(v) => onChange(replaceAt(value, i, v))} rows={2} placeholder={placeholder} />
          ) : (
            <TextInput value={s} onChange={(v) => onChange(replaceAt(value, i, v))} placeholder={placeholder} />
          )}
          <div className="pt-1">
            <RowControls index={i} length={value.length} onMove={(d) => onChange(move(value, i, d))} onRemove={() => onChange(removeAt(value, i))} />
          </div>
        </div>
      ))}
      <Button size="sm" onClick={() => onChange([...value, ""])}>
        <Plus className="size-3.5" /> {addLabel}
      </Button>
    </div>
  );
}

/* ================= MEDIA ================= */
export const isVideoUrl = (u = "") => /\.(mp4|webm|mov)(\?|$)/i.test(u);

export function MediaPreview({ url, className = "" }) {
  if (!url) {
    return (
      <div className={`grid place-items-center bg-canvas text-ink-mute ${className}`}>
        <ImageIcon className="size-5" />
      </div>
    );
  }
  return isVideoUrl(url) ? (
    <video src={url} muted playsInline preload="metadata" className={`bg-black object-cover ${className}`} />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" className={`bg-canvas object-cover ${className}`} />
  );
}

/* URL field + Upload button + small preview */
export function MediaInput({ value, onChange, accept = "image", placeholder }) {
  const inputId = useId();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const acceptAttr = accept === "video" ? "video/mp4,video/webm,video/quicktime" : accept === "image" ? "image/*" : "image/*,video/mp4,video/webm,video/quicktime";

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setErr("");
    try {
      const r = await uploadFile(file);
      onChange(r.url);
    } catch (er) {
      setErr(er.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-2">
        <MediaPreview url={value} className="size-10 shrink-0 rounded-lg ring-1 ring-line" />
        <TextInput value={value} onChange={onChange} placeholder={placeholder || (accept === "video" ? "/video.mp4 or upload" : "/image.webp or upload")} />
        <label
          htmlFor={inputId}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[13px] font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : accept === "video" ? <Film className="size-4" /> : <Upload className="size-4" />}
          Upload
        </label>
        <input id={inputId} type="file" accept={acceptAttr} onChange={onFile} className="hidden" />
      </div>
      {err && <p className="mt-1 text-[12px] font-medium text-red-600">{err}</p>}
    </div>
  );
}

/* ================= SAVE BAR ================= */
export function SaveBar({ dirty, saving, onSave, onDiscard, status }) {
  return (
    <div className="sticky bottom-0 z-30 -mx-4 mt-8 border-t border-line bg-white/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-h-5 text-[13px]">
          {status?.type === "error" && <span className="font-semibold text-red-600">{status.text}</span>}
          {status?.type === "ok" && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600">
              <Check className="size-4" /> {status.text}
            </span>
          )}
          {!status && dirty && <span className="font-semibold text-amber-600">You have unsaved changes</span>}
          {!status && !dirty && <span className="text-ink-mute">All changes saved</span>}
        </div>
        <div className="flex gap-2">
          {onDiscard && (
            <Button onClick={onDiscard} disabled={!dirty || saving}>
              <X className="size-4" /> Discard
            </Button>
          )}
          <Button variant="primary" onClick={onSave} loading={saving} disabled={!dirty}>
            <Check className="size-4" /> Save &amp; Publish
          </Button>
        </div>
      </div>
    </div>
  );
}

/* Warn before closing the tab with unsaved changes */
export function useUnsavedWarning(dirty) {
  const ref = useRef(dirty);
  useEffect(() => {
    ref.current = dirty;
  }, [dirty]);
  useEffect(() => {
    const h = (e) => {
      if (ref.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, []);
}

export function PageHeader({ title, desc, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[24px] font-extrabold tracking-tight text-ink sm:text-[28px]">{title}</h1>
        {desc && <p className="mt-1 max-w-2xl text-[14px] text-ink-soft">{desc}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Loading() {
  return (
    <div className="grid place-items-center py-24 text-ink-mute">
      <Loader2 className="size-6 animate-spin" />
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-[14px] text-red-700">
      <p className="font-semibold">{message}</p>
      {onRetry && (
        <Button className="mt-3" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
