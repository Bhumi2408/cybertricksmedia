"use client";

import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bold, ExternalLink, Eye, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Loader2, Pencil, Quote, RotateCcw, Trash2 } from "lucide-react";
import BlogContent from "@/app/components/blog/BlogContent";
import { Badge, Button, Card, ErrorBox, Field, Loading, MediaInput, PageHeader, SaveBar, StringList, TextArea, TextInput, Toggle, api, uploadFile, useUnsavedWarning } from "../../../_components/ui";

const SITE = "cybertricksmedia.com";

/* Character counter: green in the Google-friendly range, amber outside it */
function Count({ value = "", min, max }) {
  const n = value.length;
  const ok = n >= min && n <= max;
  return (
    <span className={`text-[11.5px] font-semibold ${!n ? "text-ink-mute" : ok ? "text-emerald-600" : "text-amber-600"}`}>
      {n} characters {n ? (ok ? "· good length" : n < min ? `· a bit short (aim for ${min}–${max})` : `· too long, Google may cut it (aim for ${min}–${max})`) : `· aim for ${min}–${max}`}
    </span>
  );
}

const TOOLS = [
  { icon: Heading2, title: "Heading", prefix: "## ", ph: "Heading" },
  { icon: Heading3, title: "Small heading", prefix: "### ", ph: "Small heading" },
  { icon: Bold, title: "Bold", wrap: "**", ph: "bold text" },
  { icon: Italic, title: "Italic", wrap: "*", ph: "italic text" },
  { icon: Link2, title: "Link", link: true },
  { icon: List, title: "Bullet list", prefix: "- ", ph: "First point\nSecond point" },
  { icon: ListOrdered, title: "Numbered list", numbered: true, ph: "First step\nSecond step" },
  { icon: Quote, title: "Quote", prefix: "> ", ph: "A quote" },
];

/* ================= CONTENT EDITOR (textarea + toolbar + preview) ================= */
function ContentEditor({ value, onChange }) {
  const ref = useRef(null);
  const [tab, setTab] = useState("write");
  const [uploading, setUploading] = useState(false);

  // wrap the selected text (or insert a placeholder) and keep the cursor sensible
  const wrap = (before, after = "", placeholder = "text") => {
    const ta = ref.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e } = ta;
    const sel = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    onChange(next);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + before.length, s + before.length + sel.length);
    });
  };

  // start a new block (heading, list …) on its own paragraph
  const block = (prefix, placeholder) => {
    const ta = ref.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e } = ta;
    const sel = value.slice(s, e);
    const lines = (sel || placeholder).split("\n");
    const body = lines.map((l, i) => (typeof prefix === "function" ? prefix(i) : prefix) + l.replace(/^(#{2,3} |- |\d+[.)] |> )/, "")).join("\n");
    const head = value.slice(0, s).replace(/\s*$/, "");
    const tail = value.slice(e).replace(/^\s*/, "");
    const pre = head ? `${head}\n\n` : "";
    onChange(pre + body + (tail ? `\n\n${tail}` : "\n"));
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(pre.length, pre.length + body.length);
    });
  };

  const addLink = () => {
    const url = window.prompt("Link address (e.g. /contact-us or https://…)", "/contact-us");
    if (url) wrap("[", `](${url.trim()})`, "link text");
  };

  const addImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const r = await uploadFile(file);
      const alt = (window.prompt("Short description of the image (helps Google)", "") || "").replace(/[[\]]/g, "");
      const ta = ref.current;
      const pos = ta ? ta.selectionEnd : value.length;
      const head = value.slice(0, pos).replace(/\s*$/, "");
      const tail = value.slice(pos).replace(/^\s*/, "");
      onChange(`${head ? `${head}\n\n` : ""}![${alt}](${r.url})${tail ? `\n\n${tail}` : "\n"}`);
    } catch (er) {
      window.alert(er.message);
    } finally {
      setUploading(false);
    }
  };

  const runTool = (t) => {
    if (t.link) addLink();
    else if (t.wrap) wrap(t.wrap, t.wrap, t.ph);
    else block(t.numbered ? (i) => `${i + 1}. ` : t.prefix, t.ph);
  };

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <div className="mr-2 inline-flex rounded-xl border border-line bg-canvas p-1">
          {[
            ["write", "Write", Pencil],
            ["preview", "Preview", Eye],
          ].map(([k, label, Icon]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold transition ${tab === k ? "bg-white text-brand-700 shadow-sm" : "text-ink-mute hover:text-ink"}`}
            >
              <Icon className="size-3.5" /> {label}
            </button>
          ))}
        </div>
        {tab === "write" && (
          <>
            {TOOLS.map(({ icon: Icon, ...t }) => (
              <button key={t.title} type="button" title={t.title} onClick={() => runTool(t)} className="grid size-9 place-items-center rounded-lg border border-line bg-white text-ink-soft transition hover:border-brand-300 hover:text-brand-700">
                <Icon className="size-4" />
              </button>
            ))}
            <label title="Upload an image into the post" className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[12.5px] font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-700">
              {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />} Image
              <input type="file" accept="image/*" className="sr-only" onChange={addImage} disabled={uploading} />
            </label>
          </>
        )}
      </div>

      {tab === "write" ? (
        <>
          <textarea
            ref={ref}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={22}
            spellCheck
            className="w-full resize-y rounded-xl border border-line bg-white px-4 py-3 font-mono text-[13.5px] leading-relaxed text-ink outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
          <p className="mt-2 text-[12px] leading-relaxed text-ink-mute">
            Leave an empty line between paragraphs. <code className="rounded bg-canvas px-1">## Heading</code> · <code className="rounded bg-canvas px-1">**bold**</code> ·{" "}
            <code className="rounded bg-canvas px-1">*italic*</code> · <code className="rounded bg-canvas px-1">[text](/contact-us)</code> · <code className="rounded bg-canvas px-1">- point</code> ·{" "}
            <code className="rounded bg-canvas px-1">1. step</code> · <code className="rounded bg-canvas px-1">&gt; quote</code> — or just use the buttons above.
          </p>
        </>
      ) : (
        <div className="max-h-[70vh] overflow-y-auto rounded-xl border border-line bg-white p-6 sm:p-8">
          {value.trim() ? <BlogContent content={value} /> : <p className="text-ink-mute">Nothing written yet.</p>}
        </div>
      )}
    </div>
  );
}

/* ================= PAGE ================= */
export default function EditBlog({ params }) {
  const { slug } = use(params);
  const router = useRouter();
  const [post, setPost] = useState(null);
  const [original, setOriginal] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  const load = useCallback(async () => {
    try {
      const r = await api(`/api/admin/blogs/${slug}`);
      setPost(r);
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

  const dirty = useMemo(() => post && JSON.stringify(post.data) !== original, [post, original]);
  useUnsavedWarning(dirty);

  useEffect(() => {
    if (!status) return;
    const t = setTimeout(() => setStatus(null), status.type === "ok" ? 4000 : 9000);
    return () => clearTimeout(t);
  }, [status]);

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!post) return <Loading />;

  const d = post.data;
  const seo = { title: "", description: "", keywords: [], ogImage: "", ...(d.seo || {}) };
  const set = (patch) => {
    setStatus(null);
    setPost({ ...post, data: { ...d, ...patch } });
  };
  const setSeo = (patch) => set({ seo: { ...seo, ...patch } });

  const save = async () => {
    setSaving(true);
    try {
      const r = await api(`/api/admin/blogs/${slug}`, { method: "PUT", body: { data: d } });
      setPost(r);
      setOriginal(JSON.stringify(r.data));
      setStatus({ type: "ok", text: r.data.published === false ? "Saved as draft (hidden from the website)" : "Saved — the post is live on the website" });
    } catch (e) {
      setStatus({ type: "error", text: e.message });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete the post "${d.title}"? It will be removed from the website.`)) return;
    try {
      await api(`/api/admin/blogs/${slug}`, { method: "DELETE" });
      router.push("/admin/blogs");
    } catch (e) {
      setStatus({ type: "error", text: e.message });
    }
  };

  const reset = async () => {
    if (!window.confirm("Undo all admin changes to this post and go back to the original content?")) return;
    try {
      await api(`/api/admin/blogs/${slug}?reset=1`, { method: "DELETE" });
      await load();
      setStatus({ type: "ok", text: "Original post restored" });
    } catch (e) {
      setStatus({ type: "error", text: e.message });
    }
  };

  const published = d.published !== false;
  const gTitle = seo.title || `${d.title} | Cybertricks Media`;
  const gDesc = seo.description || d.excerpt || "";

  return (
    <div>
      <Link href="/admin/blogs" className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-mute hover:text-brand-700">
        <ArrowLeft className="size-4" /> All posts
      </Link>
      <PageHeader title={d.title || slug} desc={`${SITE}/blog/${slug}`}>
        {published ? <Badge tone="green">Published</Badge> : <Badge tone="amber">Draft — hidden</Badge>}
        {published && !dirty && (
          <a href={`/blog/${slug}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-4 text-[13.5px] font-semibold text-ink-soft hover:text-brand-700">
            View post <ExternalLink className="size-4" />
          </a>
        )}
        {post.source === "edited" && (
          <Button onClick={reset}>
            <RotateCcw className="size-4" /> Restore original
          </Button>
        )}
        <Button variant="danger" onClick={remove}>
          <Trash2 className="size-4" /> Delete
        </Button>
      </PageHeader>

      <div className="space-y-6">
        <Card title="Post details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" className="sm:col-span-2">
              <TextInput value={d.title} onChange={(v) => set({ title: v })} placeholder="Post title" />
            </Field>
            <Field label="Short summary" hint="Shown on the blog list card and used as the Google description if the SEO description is empty." className="sm:col-span-2">
              <TextArea value={d.excerpt} onChange={(v) => set({ excerpt: v })} rows={3} placeholder="One or two lines about the post" />
            </Field>
            <Field label="Category" hint="e.g. Strategy, SEO, Social Media">
              <TextInput value={d.category} onChange={(v) => set({ category: v })} placeholder="Strategy" />
            </Field>
            <Field label="Author (optional)">
              <TextInput value={d.author} onChange={(v) => set({ author: v })} placeholder="e.g. Cybertricks Media Team" />
            </Field>
            <Field label="Publish date" hint="Newest posts are shown first.">
              <TextInput type="date" value={d.publishDate} onChange={(v) => set({ publishDate: v })} />
            </Field>
            <Field label="Date text shown on the post (optional)" hint="Leave empty to show the publish date, e.g. “19 December 2026”.">
              <TextInput value={d.date} onChange={(v) => set({ date: v })} placeholder="e.g. September 2026" />
            </Field>
            <div className="sm:col-span-2">
              <Toggle checked={published} onChange={(v) => set({ published: v })} label={published ? "Published — visible on the website" : "Draft — hidden from the website"} />
            </div>
          </div>
        </Card>

        <Card title="Cover image" desc="Shown at the top of the post and on the blog list. Wide images (about 1200 × 630) look best.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Image">
              <MediaInput value={d.image} onChange={(v) => set({ image: v })} />
            </Field>
            <Field label="Image description (alt text)" hint="Describe the image in a few words — helps Google Images and screen readers.">
              <TextInput value={d.imageAlt} onChange={(v) => set({ imageAlt: v })} placeholder="e.g. Marketing team planning a campaign" />
            </Field>
          </div>
        </Card>

        <Card title="Content" desc="The article itself. Use Preview to see how it will look on the website.">
          <ContentEditor value={d.content || ""} onChange={(v) => set({ content: v })} />
        </Card>

        <Card title="SEO (Google)" desc="How this post appears on Google and when shared on WhatsApp / Facebook / LinkedIn.">
          <div className="mb-5 rounded-xl border border-line bg-canvas/50 p-4">
            <p className="mb-2 text-[11.5px] font-bold uppercase tracking-wide text-ink-mute">Google preview</p>
            <p className="truncate text-[12.5px] text-emerald-700">
              {SITE} › blog › {slug}
            </p>
            <p className="mt-0.5 line-clamp-1 text-[18px] leading-snug text-[#1a0dab]">{gTitle}</p>
            <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">{gDesc || "Add a description so Google shows the right text here."}</p>
          </div>
          <div className="grid gap-4">
            <Field label="SEO title" hint={<Count value={seo.title} min={30} max={60} />}>
              <TextInput value={seo.title} onChange={(v) => setSeo({ title: v })} placeholder={`${d.title} | Cybertricks Media`} />
            </Field>
            <Field label="SEO description" hint={<Count value={seo.description} min={70} max={160} />}>
              <TextArea value={seo.description} onChange={(v) => setSeo({ description: v })} rows={3} placeholder={d.excerpt || "What the post is about, in one or two sentences"} />
            </Field>
            <Field label="Keywords" hint="Search terms this post is about (one per row).">
              <StringList value={seo.keywords} onChange={(v) => setSeo({ keywords: v })} placeholder="e.g. digital marketing agency delhi" addLabel="Add keyword" />
            </Field>
            <Field label="Social share image (optional)" hint="Picture shown when the link is shared. Leave empty to use the cover image.">
              <MediaInput value={seo.ogImage} onChange={(v) => setSeo({ ogImage: v })} />
            </Field>
          </div>
        </Card>
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={() => setPost({ ...post, data: JSON.parse(original) })} status={status} />
    </div>
  );
}
