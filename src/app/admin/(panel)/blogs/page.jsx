"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, FileText, Pencil, Plus, RotateCcw, Search, X } from "lucide-react";
import { Badge, Button, Card, ErrorBox, Field, Loading, PageHeader, Select, TextInput, api } from "../../_components/ui";
import { blogDate } from "@/app/components/blog/BlogContent";

/* "My First Post!" → "my-first-post" */
const slugify = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");

export default function BlogsAdmin() {
  const router = useRouter();
  const [state, setState] = useState({ loading: true, error: "", posts: [], deleted: [] });
  const [q, setQ] = useState("");
  const [show, setShow] = useState("all");
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api("/api/admin/blogs");
      setState({ loading: false, error: "", posts: r.posts, deleted: r.deleted });
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e.message }));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return state.posts.filter(
      (p) =>
        (show === "all" || (show === "live" ? p.published : !p.published)) &&
        (!t || p.title.toLowerCase().includes(t) || p.slug.includes(t) || p.category.toLowerCase().includes(t)),
    );
  }, [state.posts, q, show]);

  const restore = async (slug) => {
    try {
      await api(`/api/admin/blogs/${slug}?reset=1`, { method: "DELETE" });
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  if (state.loading) return <Loading />;
  if (state.error) return <ErrorBox message={state.error} onRetry={load} />;

  const live = state.posts.filter((p) => p.published).length;

  return (
    <div className="pb-12">
      <PageHeader title="Blog" desc="Write, edit and delete blog posts. Each post has its own SEO settings (Google title, description, keywords, share image).">
        <Button variant="primary" onClick={() => setCreating(true)}>
          <Plus className="size-4" /> New post
        </Button>
      </PageHeader>

      {creating && <NewPostForm onClose={() => setCreating(false)} onCreated={(slug) => router.push(`/admin/blogs/${slug}`)} />}

      <Card>
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-mute" />
            <TextInput value={q} onChange={setQ} placeholder="Search posts…" className="pl-9" />
          </div>
          <Select
            value={show}
            onChange={setShow}
            className="w-48"
            options={[
              { value: "all", label: `All posts (${state.posts.length})` },
              { value: "live", label: `Published (${live})` },
              { value: "draft", label: `Drafts (${state.posts.length - live})` },
            ]}
          />
        </div>

        <div className="space-y-2.5">
          {shown.map((p) => (
            <div key={p.slug} className="flex flex-wrap items-center gap-4 rounded-xl border border-line p-3 transition hover:border-brand-200 hover:bg-canvas/50">
              <Link href={`/admin/blogs/${p.slug}`} className="shrink-0">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt="" className="h-16 w-24 rounded-lg object-cover" />
                ) : (
                  <span className="grid h-16 w-24 place-items-center rounded-lg bg-gradient-to-br from-brand-600 to-plum-600 text-white">
                    <FileText className="size-6" />
                  </span>
                )}
              </Link>
              <div className="min-w-[200px] flex-1">
                <Link href={`/admin/blogs/${p.slug}`} className="line-clamp-2 font-bold text-ink hover:text-brand-700">
                  {p.title}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-ink-mute">
                  {p.published ? <Badge tone="green">Published</Badge> : <Badge tone="amber">Draft — hidden</Badge>}
                  {p.category && <span>{p.category}</span>}
                  {blogDate(p) && <span>· {blogDate(p)}</span>}
                  <span className="truncate">· /blog/{p.slug}</span>
                </div>
              </div>
              <div className="flex gap-1.5">
                {p.published && (
                  <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer" className="grid size-8 place-items-center rounded-lg border border-line text-ink-mute hover:text-brand-700" title="View on website">
                    <ExternalLink className="size-3.5" />
                  </a>
                )}
                <Link href={`/admin/blogs/${p.slug}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[12.5px] font-semibold text-ink-soft hover:text-brand-700">
                  <Pencil className="size-3.5" /> Edit
                </Link>
              </div>
            </div>
          ))}
          {shown.length === 0 && (
            <p className="py-8 text-center text-[14px] text-ink-mute">{state.posts.length ? "No posts match." : "No posts yet — click “New post” to write the first one."}</p>
          )}
        </div>
      </Card>

      {state.deleted.length > 0 && (
        <Card title="Deleted original posts" desc="These built-in posts were deleted from the website. You can bring them back." className="mt-6">
          <div className="space-y-2">
            {state.deleted.map((p) => (
              <div key={p.slug} className="flex items-center justify-between gap-3 rounded-xl border border-line px-4 py-2.5">
                <span className="text-[14px] font-semibold text-ink-soft">{p.title}</span>
                <Button size="sm" onClick={() => restore(p.slug)}>
                  <RotateCcw className="size-3.5" /> Restore
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function NewPostForm({ onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const finalSlug = slugTouched ? slug : slugify(title);

  const create = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const r = await api("/api/admin/blogs", { method: "POST", body: { title, slug: finalSlug } });
      onCreated(r.slug);
    } catch (er) {
      setErr(er.message);
      setBusy(false);
    }
  };

  return (
    <Card
      title="New blog post"
      desc="It starts as a draft (hidden from the website). Write the content, then switch on “Published”."
      className="mb-6 border-brand-200"
      actions={
        <button type="button" onClick={onClose} className="grid size-8 place-items-center rounded-lg text-ink-mute hover:bg-canvas" aria-label="Close">
          <X className="size-4" />
        </button>
      }
    >
      <form onSubmit={create} className="grid gap-4 sm:grid-cols-2">
        <Field label="Post title">
          <TextInput value={title} onChange={setTitle} placeholder="e.g. 10 SEO Tips for Small Businesses" autoFocus />
        </Field>
        <Field label="Web address" hint={`cybertricksmedia.com/blog/${finalSlug || "…"}`}>
          <TextInput
            value={finalSlug}
            onChange={(v) => {
              setSlugTouched(true);
              setSlug(v.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
            }}
            placeholder="seo-tips-small-business"
          />
        </Field>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <Button type="submit" variant="primary" loading={busy} disabled={!title.trim() || !finalSlug}>
            Create post
          </Button>
          {err && <span className="text-[13px] font-semibold text-red-600">{err}</span>}
        </div>
      </form>
    </Card>
  );
}
