"use client";

import { Plus, RotateCcw } from "lucide-react";
import { useSection } from "../../_components/useSection";
import { Button, Card, ErrorBox, Field, Loading, NumberInput, PageHeader, RowControls, SaveBar, TextInput, move, removeAt, replaceAt } from "../../_components/ui";

const CARDS = [
  { key: "leads", title: "Big card (left)", extra: { key: "desc", label: "Small text under it" } },
  { key: "years", title: "Ring card" },
  { key: "campaigns", title: "Gradient card" },
  { key: "live", title: "“Live” card (wide)", extra: { key: "badge", label: "Badge text" } },
];

const fmt = (n) => Number(n || 0).toLocaleString("en-IN");

export default function HomeStatsAdmin() {
  const s = useSection("home");

  if (s.loading) return <Loading />;
  if (s.error) return <ErrorBox message={s.error} onRetry={s.reload} />;

  const d = s.data;
  const stats = d.aboutStats || [];
  const setStats = (v) => s.setData({ ...d, aboutStats: v });
  const setCard = (key, patch) => s.setData({ ...d, scorecard: { ...d.scorecard, [key]: { ...d.scorecard[key], ...patch } } });

  return (
    <div>
      <PageHeader title="Home Page Stats" desc="Numbers shown on the home page — the stats row in the About section and the 4 animated counters in the dark Scorecard section.">
        <Button onClick={s.resetToDefault} disabled={s.info.source === "default"}>
          <RotateCcw className="size-4" /> Restore original
        </Button>
      </PageHeader>

      <div className="space-y-6">
        <Card title={`About section stats (${stats.length})`} desc="Short stats under the About text, e.g. “4200+ Happy Clients”. Add, edit, reorder or delete freely (up to 8).">
          <div className="space-y-2">
            {stats.map((st, i) => (
              <div key={i} className="grid items-end gap-2 rounded-xl border border-line bg-canvas/40 p-3 sm:grid-cols-[160px_1fr_auto]">
                <Field label="Number">
                  <TextInput value={st.value} onChange={(v) => setStats(replaceAt(stats, i, { ...st, value: v }))} placeholder="4200+" />
                </Field>
                <Field label="Label">
                  <TextInput value={st.label} onChange={(v) => setStats(replaceAt(stats, i, { ...st, label: v }))} placeholder="Happy Clients" />
                </Field>
                <div className="pb-1.5">
                  <RowControls
                    index={i}
                    length={stats.length}
                    onMove={(dir) => setStats(move(stats, i, dir))}
                    onRemove={() => window.confirm(`Delete “${st.value} ${st.label}”?`) && setStats(removeAt(stats, i))}
                  />
                </div>
              </div>
            ))}
            <Button size="sm" disabled={stats.length >= 8} onClick={() => setStats([...stats, { value: "", label: "" }])}>
              <Plus className="size-3.5" /> Add stat
            </Button>
          </div>
        </Card>

        <Card title="Scorecard counters" desc="The 4 big animated numbers (“Proof, Not Promises”). The design has exactly 4 cards, so these can be edited but not added or removed. Enter plain numbers — they count up on the website.">
          <div className="grid gap-4 md:grid-cols-2">
            {CARDS.map(({ key, title, extra }) => {
              const c = d.scorecard[key] || {};
              return (
                <div key={key} className="rounded-xl border border-line bg-canvas/40 p-4">
                  <p className="mb-3 text-[13px] font-bold uppercase tracking-wide text-ink-mute">{title}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Number" hint={`Shows as ${fmt(c.value)}`}>
                      <NumberInput min={0} value={c.value} onChange={(v) => setCard(key, { value: v })} />
                    </Field>
                    <Field label="Label">
                      <TextInput value={c.label} onChange={(v) => setCard(key, { label: v })} />
                    </Field>
                    {extra && (
                      <Field label={extra.label} className="sm:col-span-2">
                        <TextInput value={c[extra.key] || ""} onChange={(v) => setCard(key, { [extra.key]: v })} />
                      </Field>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <SaveBar dirty={s.dirty} saving={s.saving} onSave={s.save} onDiscard={s.discard} status={s.status} />
    </div>
  );
}
