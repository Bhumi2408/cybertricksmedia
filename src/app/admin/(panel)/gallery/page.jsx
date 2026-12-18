"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Play, RotateCcw, Trash2, Upload } from "lucide-react";
import { useSection } from "../../_components/useSection";
import {
  Button,
  Card,
  ErrorBox,
  Field,
  IconButton,
  Loading,
  MediaInput,
  MediaPreview,
  PageHeader,
  SaveBar,
  Select,
  StringList,
  isVideoUrl,
  move,
  removeAt,
  replaceAt,
  uploadFile,
} from "../../_components/ui";

export default function GalleryAdmin() {
  const s = useSection("gallery");
  // one selector: filters the items below AND is the category new uploads go into
  const [filter, setFilter] = useState("All");
  const [uploading, setUploading] = useState(null); // { done, total }
  const [uploadErr, setUploadErr] = useState("");

  if (s.loading) return <Loading />;
  if (s.error) return <ErrorBox message={s.error} onRetry={s.reload} />;

  const { categories, items, stack } = s.data;
  const set = (patch) => s.setData({ ...s.data, ...patch });
  const setItem = (i, patch) => set({ items: replaceAt(items, i, { ...items[i], ...patch }) });

  const targetCat = filter !== "All" && categories.includes(filter) ? filter : "";

  const onUpload = async (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = "";
    if (!files.length || !targetCat) return;
    setUploadErr("");
    setUploading({ done: 0, total: files.length });
    const added = [];
    const errors = [];
    let base = Date.now();
    for (const f of files) {
      try {
        const r = await uploadFile(f);
        added.push(r.type === "video" ? { id: base++, cat: targetCat, type: "video", src: r.url } : { id: base++, cat: targetCat, img: r.url });
      } catch (err) {
        errors.push(`${f.name}: ${err.message}`);
      }
      setUploading((u) => ({ ...u, done: u.done + 1 }));
    }
    setUploading(null);
    if (errors.length) setUploadErr(errors.join(" · "));
    if (added.length) s.setData({ ...s.data, items: [...added, ...s.data.items] });
  };

  const shown = items.map((it, i) => ({ it, i })).filter(({ it }) => filter === "All" || it.cat === filter);

  return (
    <div>
      <PageHeader title="Gallery" desc="Photos and videos on the Gallery page. New uploads are added at the top — use the arrows to change the order.">
        <Button onClick={s.resetToDefault} disabled={s.info.source === "default"}>
          <RotateCcw className="size-4" /> Restore original
        </Button>
      </PageHeader>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card title="Category" desc="Pick a category to see only its photos & videos and to upload into it. “All” shows everything.">
            <div className="flex flex-wrap gap-2">
              {["All", ...categories].map((c) => {
                const n = c === "All" ? items.length : items.filter((it) => it.cat === c).length;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setFilter(c)}
                    className={`rounded-xl px-4 py-2 text-[13.5px] font-semibold transition ${
                      filter === c ? "bg-gradient-to-r from-brand-600 to-plum-600 text-white" : "border border-line bg-white text-ink-soft hover:text-brand-700"
                    }`}
                  >
                    {c} <span className={filter === c ? "text-white/70" : "text-ink-mute"}>({n})</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-5">
              <label
                className={`inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-plum-600 px-5 text-[13.5px] font-semibold text-white ${
                  uploading || !targetCat ? "pointer-events-none opacity-50" : "cursor-pointer"
                }`}
              >
                {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                {uploading ? `Uploading ${uploading.done}/${uploading.total}…` : targetCat ? `Upload to “${targetCat}”` : "Upload"}
                <input type="file" multiple disabled={!targetCat} accept="image/*,video/mp4,video/webm,video/quicktime" onChange={onUpload} className="hidden" />
              </label>
              <p className="text-[12.5px] text-ink-mute">
                {targetCat
                  ? "Photos are converted to WebP automatically (max 15 MB each). Videos: MP4 / WebM, max 200 MB."
                  : "Choose a category above to upload photos or videos into it."}
              </p>
            </div>
            {uploadErr && <p className="mt-3 text-[12.5px] font-medium text-red-600">{uploadErr}</p>}
          </Card>

          <Card title={filter === "All" ? `All items (${items.length})` : `${filter} (${shown.length})`}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {shown.map(({ it, i }) => {
                const isVideo = it.type === "video";
                return (
                  <div key={it.id} className="overflow-hidden rounded-xl border border-line bg-white">
                    <div className="relative aspect-[4/3] bg-canvas">
                      <MediaPreview url={isVideo ? it.src : it.img} className="absolute inset-0 size-full" />
                      {isVideo && (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-bold text-white">
                          <Play className="size-3" /> Video
                        </span>
                      )}
                      <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-bold text-ink">#{i + 1}</span>
                    </div>
                    <div className="space-y-2 p-3">
                      <Select value={it.cat} onChange={(v) => setItem(i, { cat: v })} options={categories.includes(it.cat) ? categories : [it.cat, ...categories]} />
                      <MediaInput
                        accept={isVideo ? "video" : "image"}
                        value={isVideo ? it.src : it.img}
                        onChange={(url) => setItem(i, isVideo ? { src: url } : { img: url })}
                      />
                      {isVideo && (
                        <Field label="Poster image (optional)">
                          <MediaInput accept="image" value={it.img} onChange={(url) => setItem(i, { img: url })} />
                        </Field>
                      )}
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex gap-1">
                          <IconButton title="Move earlier" disabled={i === 0} onClick={() => set({ items: move(items, i, -1) })}>
                            <ArrowUp className="size-3.5" />
                          </IconButton>
                          <IconButton title="Move later" disabled={i === items.length - 1} onClick={() => set({ items: move(items, i, 1) })}>
                            <ArrowDown className="size-3.5" />
                          </IconButton>
                        </div>
                        <IconButton
                          title="Delete"
                          danger
                          onClick={() => window.confirm("Remove this item from the gallery?") && set({ items: removeAt(items, i) })}
                        >
                          <Trash2 className="size-3.5" />
                        </IconButton>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {shown.length === 0 && <p className="text-[14px] text-ink-mute">Nothing in this category yet.</p>}
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Categories" desc="Filter tabs on the Gallery page.">
            <StringList value={categories} onChange={(v) => set({ categories: v })} placeholder="e.g. Events" addLabel="Add category" />
          </Card>
          <Card title="Banner photos" desc="The 3 floating photos at the top of the Gallery page.">
            <div className="space-y-3">
              {[0, 1, 2].map((k) => (
                <MediaInput
                  key={k}
                  accept="image"
                  value={stack[k] || ""}
                  onChange={(url) => {
                    const next = [stack[0] || "", stack[1] || "", stack[2] || ""];
                    next[k] = isVideoUrl(url) ? "" : url;
                    set({ stack: next });
                  }}
                />
              ))}
            </div>
          </Card>
        </div>
      </div>

      <SaveBar dirty={s.dirty} saving={s.saving} onSave={s.save} onDiscard={s.discard} status={s.status} />
    </div>
  );
}
