"use client";

import { use, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, RotateCcw, Trash2 } from "lucide-react";
import { ArrayField, ObjectFields, humanize } from "../../../_components/JsonForm";
import IconPicker from "../../../_components/IconPicker";
import { Badge, Button, Card, ErrorBox, Field, Loading, PageHeader, SaveBar, Select, TextInput, api, useUnsavedWarning } from "../../../_components/ui";

/* What the banner shows when no custom labels are set (same rule as the website) */
function autoChips(data, kind) {
  if (kind === "category") return (data.subs || []).slice(0, 3).map((s) => ({ text: s.name || "", icon: s.fa ? `fa:${s.fa}` : s.icon || "Sparkles" }));
  return (data.highlights || []).slice(0, 3).map((h) => ({ text: h.t || "", icon: h.icon || "Sparkles" }));
}

/* Floating labels over the banner image (e.g. Outdoor / Indoor / Cinema Advertising) */
function BannerChips({ data, kind, onChange }) {
  const custom = Array.isArray(data.heroChips) && data.heroChips.some((c) => c && c.text);
  const auto = autoChips(data, kind);
  const chips = [0, 1, 2].map((i) => ({ text: "", icon: "Sparkles", ...((custom ? data.heroChips : auto)[i] || {}) }));
  const set = (i, patch) => onChange(chips.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  return (
    <Card
      title="Banner floating labels"
      desc={`The 3 small labels floating over the banner image. ${custom ? "Custom text is in use." : `Right now they are picked automatically from the first 3 ${kind === "category" ? "sub-services" : "highlights"} — edit any of them to set your own.`}`}
    >
      <div className="space-y-3">
        {chips.map((c, i) => (
          <div key={i} className="grid gap-2 rounded-xl border border-line bg-canvas/40 p-3 sm:grid-cols-[1fr_220px] sm:items-end">
            <Field label={`Label ${i + 1} — text`} hint={i === 0 ? "Leave empty to hide this label" : undefined}>
              <TextInput value={c.text} onChange={(v) => set(i, { text: v })} placeholder="e.g. Outdoor Advertising" />
            </Field>
            <Field label="Icon">
              <IconPicker value={c.icon} onChange={(v) => set(i, { icon: v })} />
            </Field>
          </div>
        ))}
        {custom && (
          <Button size="sm" onClick={() => onChange(null)}>
            <RotateCcw className="size-3.5" /> Back to automatic labels
          </Button>
        )}
      </div>
    </Card>
  );
}

/* Top part of the page — everything else (lists) gets its own card */
const BASIC_KEYS = ["eyebrow", "title", "titleAccent", "intro", "banner", "gradient", "fa", "parent"];
const SECTION_HELP = {
  stats: "Small numbers shown in the banner (e.g. 1,200+ Pages Managed).",
  highlights: "Three feature boxes under the banner.",
  groups: "Services offered, grouped under headings.",
  process: "How it works — step by step.",
  faqs: "Questions & answers (also used for Google FAQ results).",
  values: "Why-choose-us boxes on the category page.",
  subs: "Service cards linking to the service pages.",
};

export default function EditPage({ params }) {
  const { slug } = use(params);
  const router = useRouter();
  const [page, setPage] = useState(null);
  const [original, setOriginal] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);
  const [categories, setCategories] = useState([]);

  // category pages for the "Parent category" dropdown
  useEffect(() => {
    api("/api/admin/pages")
      .then((r) => setCategories(r.pages.filter((p) => p.kind === "category")))
      .catch(() => {});
  }, []);

  const load = useCallback(async () => {
    try {
      const r = await api(`/api/admin/pages/${slug}`);
      setPage(r);
      setOriginal(JSON.stringify(r.data));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [slug]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial load from the API
    load();
  }, [load]);

  const dirty = useMemo(() => page && JSON.stringify(page.data) !== original, [page, original]);
  useUnsavedWarning(dirty);

  useEffect(() => {
    if (!status) return;
    const t = setTimeout(() => setStatus(null), status.type === "ok" ? 4000 : 9000);
    return () => clearTimeout(t);
  }, [status]);

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!page) return <Loading />;

  const data = page.data;
  const setData = (next) => {
    setStatus(null);
    setPage({ ...page, data: next });
  };

  const save = async () => {
    setSaving(true);
    try {
      const r = await api(`/api/admin/pages/${slug}`, { method: "PUT", body: { data } });
      setPage(r);
      setOriginal(JSON.stringify(r.data));
      setStatus({ type: "ok", text: "Saved — the page is updated" });
    } catch (e) {
      setStatus({ type: "error", text: e.message });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete the page "/${slug}" from the website?`)) return;
    try {
      await api(`/api/admin/pages/${slug}`, { method: "DELETE" });
      router.push("/admin/services");
    } catch (e) {
      setStatus({ type: "error", text: e.message });
    }
  };

  const reset = async () => {
    if (!window.confirm("Undo all admin changes to this page and go back to the original content?")) return;
    try {
      await api(`/api/admin/pages/${slug}?reset=1`, { method: "DELETE" });
      await load();
      setStatus({ type: "ok", text: "Original content restored" });
    } catch (e) {
      setStatus({ type: "error", text: e.message });
    }
  };

  const basics = Object.fromEntries(BASIC_KEYS.filter((k) => k in data && k !== "parent").map((k) => [k, data[k]]));
  const rawParent = String(data.parent?.href || "").replace(/^\//, "");
  const parentSlug = rawParent === "services" ? "" : rawParent;
  const parentKnown = categories.some((c) => c.slug === parentSlug);
  const seo = data.seo || { title: "", description: "", keywords: [] };
  const SKIP = ["seo", "slug", "heroChips"];
  const listKeys = Object.keys(data).filter((k) => !BASIC_KEYS.includes(k) && !SKIP.includes(k) && Array.isArray(data[k]));
  const otherKeys = Object.keys(data).filter((k) => !BASIC_KEYS.includes(k) && !SKIP.includes(k) && !Array.isArray(data[k]));

  return (
    <div>
      <Link href="/admin/services" className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-mute hover:text-brand-700">
        <ArrowLeft className="size-4" /> All pages
      </Link>
      <PageHeader title={data.eyebrow || slug} desc={`cybertricksmedia.com/${slug}`}>
        <Badge tone={page.source === "default" ? "neutral" : page.source === "new" ? "green" : "brand"}>
          {page.source === "default" ? "Original" : page.source === "new" ? "New page" : "Edited"}
        </Badge>
        <a href={`/${slug}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-4 text-[13.5px] font-semibold text-ink-soft hover:text-brand-700">
          View page <ExternalLink className="size-4" />
        </a>
        {page.source === "edited" && (
          <Button onClick={reset}>
            <RotateCcw className="size-4" /> Restore original
          </Button>
        )}
        <Button variant="danger" onClick={remove}>
          <Trash2 className="size-4" /> Delete
        </Button>
      </PageHeader>

      <div className="space-y-6">
        <Card title="Page basics" desc="Banner heading, intro and image.">
          {page.kind === "service" && (
            <Field
              label="Parent category"
              className="mb-4"
              hint="The page is listed under this category in the header menu and on the category page."
            >
              <Select
                value={parentSlug}
                onChange={(v) => {
                  const c = categories.find((x) => x.slug === v);
                  setData({ ...data, parent: c ? { label: c.title, href: `/${c.slug}` } : { label: "Services", href: "/services" } });
                }}
                placeholder="— none (shown under “More Services”) —"
                options={[
                  ...categories.map((c) => ({ value: c.slug, label: c.title })),
                  ...(parentSlug && !parentKnown && categories.length ? [{ value: parentSlug, label: `⚠ ${data.parent?.label || parentSlug} (page not found)` }] : []),
                ]}
              />
            </Field>
          )}
          <ObjectFields value={{ ...basics, ...Object.fromEntries(otherKeys.map((k) => [k, data[k]])) }} onChange={(v) => setData({ ...data, ...v })} />
        </Card>

        <BannerChips
          data={data}
          kind={page.kind}
          onChange={(chips) => {
            const next = { ...data };
            if (chips) next.heroChips = chips;
            else delete next.heroChips;
            setData(next);
          }}
        />

        <Card title="SEO" desc="Google title, description and keywords for this page.">
          <ObjectFields value={seo} onChange={(v) => setData({ ...data, seo: v })} />
        </Card>

        {listKeys.map((k) => (
          <Card key={k} title={`${humanize(k)} (${data[k].length})`} desc={SECTION_HELP[k]}>
            <ArrayField bare name={k} value={data[k]} onChange={(v) => setData({ ...data, [k]: v })} />
          </Card>
        ))}
      </div>

      <SaveBar
        dirty={dirty}
        saving={saving}
        onSave={save}
        onDiscard={() => setData(JSON.parse(original))}
        status={status}
      />
    </div>
  );
}
