"use client";

import { useState } from "react";
import { Loader2, Plus, RotateCcw, Search, Upload } from "lucide-react";
import { useSection } from "../../_components/useSection";
import { Button, Card, ErrorBox, Loading, MediaInput, PageHeader, RowControls, SaveBar, TextInput, move, removeAt, replaceAt, uploadFile } from "../../_components/ui";

/* "sound-boss_logo.png" → "Sound Boss Logo" */
const nameFromFile = (f) =>
  f.name
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

export default function ClientsAdmin() {
  const s = useSection("clients");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState("");

  if (s.loading) return <Loading />;
  if (s.error) return <ErrorBox message={s.error} onRetry={s.reload} />;

  const list = s.data.clients || [];
  const setList = (v) => s.setData({ ...s.data, clients: v });
  const term = q.trim().toLowerCase();
  const shown = list.map((c, i) => ({ c, i })).filter(({ c }) => !term || c.name.toLowerCase().includes(term));

  // upload several logos at once → one client each
  const bulkUpload = async (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = "";
    if (!files.length) return;
    const added = [];
    for (const [n, f] of files.entries()) {
      setBusy(`Uploading ${n + 1} of ${files.length}…`);
      try {
        const r = await uploadFile(f);
        added.push({ name: nameFromFile(f), img: r.url });
      } catch (er) {
        window.alert(`${f.name}: ${er.message}`);
      }
    }
    setBusy("");
    if (added.length) setList([...list, ...added]);
  };

  return (
    <div>
      <PageHeader title="Our Clients" desc="Client logos in the “Our Portfolio” section of the home page (3 scrolling rows). Logos with a transparent or white background look best.">
        <Button onClick={s.resetToDefault} disabled={s.info.source === "default"}>
          <RotateCcw className="size-4" /> Restore original
        </Button>
      </PageHeader>

      <Card
        title={`Client logos (${list.length})`}
        desc="Rename, replace the logo, reorder or delete. New clients are added at the end."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[13px] font-semibold text-ink-soft hover:border-brand-300 hover:text-brand-700">
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
              {busy || "Upload logos"}
              <input type="file" accept="image/*" multiple className="hidden" onChange={bulkUpload} disabled={Boolean(busy)} />
            </label>
            <Button size="sm" variant="primary" onClick={() => setList([...list, { name: "", img: "" }])}>
              <Plus className="size-3.5" /> Add client
            </Button>
          </div>
        }
      >
        <div className="relative mb-4 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-mute" />
          <TextInput value={q} onChange={setQ} placeholder="Search clients…" className="pl-9" />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {shown.map(({ c, i }) => (
            <div key={i} className="flex gap-3 rounded-xl border border-line bg-white p-3">
              <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-white p-1.5">
                {c.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.img} alt={c.name} className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="text-[11px] text-ink-mute">No logo</span>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] font-bold text-ink-mute">#{i + 1}</span>
                  <TextInput value={c.name} onChange={(v) => setList(replaceAt(list, i, { ...c, name: v }))} placeholder="Client name" />
                </div>
                <MediaInput value={c.img} onChange={(v) => setList(replaceAt(list, i, { ...c, img: v }))} />
              </div>
              <div className="pt-1">
                <RowControls
                  index={i}
                  length={list.length}
                  onMove={(dir) => setList(move(list, i, dir))}
                  onRemove={() => window.confirm(`Remove “${c.name || "this client"}”?`) && setList(removeAt(list, i))}
                />
              </div>
            </div>
          ))}
        </div>
        {!shown.length && <p className="py-8 text-center text-[13.5px] text-ink-mute">No clients found.</p>}
      </Card>

      <SaveBar dirty={s.dirty} saving={s.saving} onSave={s.save} onDiscard={s.discard} status={s.status} />
    </div>
  );
}
