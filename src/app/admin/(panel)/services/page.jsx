"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Pencil, Plus, RotateCcw, Search, X } from "lucide-react";
import { Badge, Button, Card, ErrorBox, Field, Loading, PageHeader, Select, TextInput, api } from "../../_components/ui";

const SOURCE = {
  default: { tone: "neutral", text: "Original" },
  edited: { tone: "brand", text: "Edited" },
  new: { tone: "green", text: "New" },
};

export default function ServicesAdmin() {
  const router = useRouter();
  const [state, setState] = useState({ loading: true, error: "", pages: [], deleted: [] });
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("all");
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api("/api/admin/pages");
      setState({ loading: false, error: "", pages: r.pages, deleted: r.deleted });
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e.message }));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return state.pages.filter(
      (p) => (kind === "all" || p.kind === kind) && (!t || p.title.toLowerCase().includes(t) || p.slug.includes(t) || p.parent.toLowerCase().includes(t)),
    );
  }, [state.pages, q, kind]);

  const restore = async (slug) => {
    try {
      await api(`/api/admin/pages/${slug}?reset=1`, { method: "DELETE" });
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  if (state.loading) return <Loading />;
  if (state.error) return <ErrorBox message={state.error} onRetry={load} />;

  return (
    <div className="pb-12">
      <PageHeader title="Service Pages" desc="Category pages (e.g. Social Media Marketing) and their service pages (e.g. Facebook Marketing).">
        <Button variant="primary" onClick={() => setCreating(true)}>
          <Plus className="size-4" /> New page
        </Button>
      </PageHeader>

      {creating && <NewPageForm pages={state.pages} onClose={() => setCreating(false)} onCreated={(slug) => router.push(`/admin/services/${slug}`)} />}

      <Card>
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-mute" />
            <TextInput value={q} onChange={setQ} placeholder="Search pages…" className="pl-9" />
          </div>
          <Select
            value={kind}
            onChange={setKind}
            className="w-48"
            options={[
              { value: "all", label: "All pages" },
              { value: "category", label: "Category pages" },
              { value: "service", label: "Service pages" },
            ]}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line text-[12px] uppercase tracking-wide text-ink-mute">
                <th className="py-2 pr-3 font-semibold">Page</th>
                <th className="py-2 pr-3 font-semibold">Type</th>
                <th className="py-2 pr-3 font-semibold">Category</th>
                <th className="py-2 pr-3 font-semibold">Status</th>
                <th className="py-2 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.slug} className="border-b border-line last:border-0 hover:bg-canvas/60">
                  <td className="py-2.5 pr-3">
                    <Link href={`/admin/services/${p.slug}`} className="font-semibold text-ink hover:text-brand-700">
                      {p.title}
                    </Link>
                    <span className="block text-[12px] text-ink-mute">/{p.slug}</span>
                  </td>
                  <td className="py-2.5 pr-3 capitalize text-ink-soft">{p.kind}</td>
                  <td className="py-2.5 pr-3 text-ink-soft">{p.parent || "—"}</td>
                  <td className="py-2.5 pr-3">
                    <Badge tone={SOURCE[p.source].tone}>{SOURCE[p.source].text}</Badge>
                  </td>
                  <td className="py-2.5">
                    <div className="flex justify-end gap-1.5">
                      <a href={`/${p.slug}`} target="_blank" rel="noreferrer" className="grid size-8 place-items-center rounded-lg border border-line text-ink-mute hover:text-brand-700" title="View on website">
                        <ExternalLink className="size-3.5" />
                      </a>
                      <Link href={`/admin/services/${p.slug}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[12.5px] font-semibold text-ink-soft hover:text-brand-700">
                        <Pencil className="size-3.5" /> Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && <p className="py-6 text-center text-[14px] text-ink-mute">No pages match.</p>}
        </div>
      </Card>

      {state.deleted.length > 0 && (
        <Card title="Deleted original pages" desc="These built-in pages were deleted from the website. You can bring them back." className="mt-6">
          <ul className="divide-y divide-line">
            {state.deleted.map((p) => (
              <li key={p.slug} className="flex items-center justify-between gap-3 py-2.5 text-[13.5px]">
                <span>
                  <span className="font-semibold text-ink">{p.title}</span> <span className="text-ink-mute">/{p.slug}</span>
                </span>
                <Button size="sm" onClick={() => restore(p.slug)}>
                  <RotateCcw className="size-3.5" /> Restore
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function NewPageForm({ pages, onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [kind, setKind] = useState("service");
  const [copyFrom, setCopyFrom] = useState("");
  const [parent, setParent] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const autoSlug = (t) => t.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const templates = pages.filter((p) => p.kind === kind);
  const from = copyFrom || templates[0]?.slug || "";

  const create = async () => {
    setBusy(true);
    setError("");
    try {
      const r = await api("/api/admin/pages", { method: "POST", body: { title, slug, kind, copyFrom: from, parent } });
      onCreated(r.slug);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <Card
      title="Create a new page"
      desc="The new page starts as a copy of an existing page — then you change the text, images and SEO."
      className="mb-6 border-brand-200"
      actions={
        <button type="button" onClick={onClose} className="grid size-8 place-items-center rounded-lg text-ink-mute hover:bg-canvas" aria-label="Close">
          <X className="size-4" />
        </button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Page name *">
          <TextInput
            value={title}
            onChange={(v) => {
              setTitle(v);
              if (!slugTouched) setSlug(autoSlug(v));
            }}
            placeholder="e.g. WhatsApp Marketing"
          />
        </Field>
        <Field label="URL *" hint={slug ? `cybertricksmedia.com/${slug}` : "small letters, numbers and dashes"}>
          <TextInput
            value={slug}
            onChange={(v) => {
              setSlugTouched(true);
              setSlug(autoSlug(v));
            }}
            placeholder="whatsapp-marketing"
          />
        </Field>
        <Field label="Page type">
          <Select
            value={kind}
            onChange={(v) => {
              setKind(v);
              setCopyFrom("");
            }}
            options={[
              { value: "service", label: "Service page" },
              { value: "category", label: "Category page" },
            ]}
          />
        </Field>
        <Field label="Start as a copy of">
          <Select value={from} onChange={setCopyFrom} options={templates.map((p) => ({ value: p.slug, label: p.title }))} />
        </Field>
        {kind === "service" && (
          <Field label="Parent category" hint="Shown under this category in the header menu and on the category page" className="sm:col-span-2">
            <Select
              value={parent}
              onChange={setParent}
              placeholder="Same as the copied page"
              options={pages.filter((p) => p.kind === "category").map((p) => ({ value: p.slug, label: p.title }))}
            />
          </Field>
        )}
      </div>
      {error && <p className="mt-3 text-[13px] font-medium text-red-600">{error}</p>}
      <p className="mt-3 text-[12.5px] text-ink-mute">
        The new page goes live at its URL, in the sitemap, in the header Services menu and on its category page.
      </p>
      <div className="mt-4 flex gap-2">
        <Button variant="primary" onClick={create} loading={busy} disabled={!title.trim() || !slug}>
          Create page
        </Button>
        <Button onClick={onClose}>Cancel</Button>
      </div>
    </Card>
  );
}
