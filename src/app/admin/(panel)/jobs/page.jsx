"use client";

import { useState } from "react";
import { ChevronDown, Plus, RotateCcw } from "lucide-react";
import { useSection } from "../../_components/useSection";
import {
  Badge,
  Button,
  Card,
  ErrorBox,
  Field,
  Loading,
  NumberInput,
  PageHeader,
  RowControls,
  SaveBar,
  Select,
  StringList,
  TextArea,
  TextInput,
  Toggle,
  move,
  removeAt,
  replaceAt,
} from "../../_components/ui";

const BLANK_JOB = {
  title: "",
  cat: "",
  openings: 1,
  type: "Full-time",
  location: "Pitampura, Delhi",
  exp: "",
  desc: "",
  skills: [],
};

export default function JobsAdmin() {
  const s = useSection("jobs");
  const [open, setOpen] = useState(null);

  if (s.loading) return <Loading />;
  if (s.error) return <ErrorBox message={s.error} onRetry={s.reload} />;

  const { categories, jobs } = s.data;
  const set = (patch) => s.setData({ ...s.data, ...patch });
  const setJob = (i, patch) => set({ jobs: replaceAt(jobs, i, { ...jobs[i], ...patch }) });

  const addJob = () => {
    set({ jobs: [{ ...BLANK_JOB, cat: categories[0] || "" }, ...jobs] });
    setOpen(0);
  };

  return (
    <div>
      <PageHeader title="Careers / Jobs" desc="Job openings shown on the Careers page. Hidden jobs stay here but don't appear on the website.">
        <Button onClick={s.resetToDefault} disabled={s.info.source === "default"}>
          <RotateCcw className="size-4" /> Restore original
        </Button>
        <Button variant="primary" onClick={addJob}>
          <Plus className="size-4" /> New job post
        </Button>
      </PageHeader>

      <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
        <div className="space-y-3">
          {jobs.length === 0 && <Card><p className="text-[14px] text-ink-mute">No jobs yet. Click “New job post”.</p></Card>}
          {jobs.map((j, i) => {
            const isOpen = open === i;
            return (
              <div key={i} className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
                <div className="flex items-center gap-3 px-4 py-3">
                  <button type="button" onClick={() => setOpen(isOpen ? null : i)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <ChevronDown className={`size-4 shrink-0 text-ink-mute transition ${isOpen ? "rotate-180" : ""}`} />
                    <span className="min-w-0">
                      <span className="block truncate text-[14.5px] font-bold text-ink">{j.title || "Untitled job"}</span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12px] text-ink-mute">
                        {j.cat && <Badge tone="brand">{j.cat}</Badge>}
                        <span>{j.openings} opening{j.openings === 1 ? "" : "s"}</span>
                        {j.active === false && <Badge tone="amber">Hidden</Badge>}
                      </span>
                    </span>
                  </button>
                  <RowControls
                    index={i}
                    length={jobs.length}
                    onMove={(d) => {
                      set({ jobs: move(jobs, i, d) });
                      setOpen(null);
                    }}
                    onDuplicate={() => set({ jobs: [...jobs.slice(0, i + 1), { ...j, title: `${j.title} (copy)` }, ...jobs.slice(i + 1)] })}
                    onRemove={() => {
                      if (window.confirm(`Delete "${j.title || "this job"}"?`)) {
                        set({ jobs: removeAt(jobs, i) });
                        setOpen(null);
                      }
                    }}
                  />
                </div>

                {isOpen && (
                  <div className="grid gap-4 border-t border-line bg-canvas/50 p-4 sm:grid-cols-2 sm:p-5">
                    <Field label="Job title *" className="sm:col-span-2">
                      <TextInput value={j.title} onChange={(v) => setJob(i, { title: v })} placeholder="e.g. Senior Executive – SEO" />
                    </Field>
                    <Field label="Category *">
                      <Select value={j.cat} onChange={(v) => setJob(i, { cat: v })} options={categories} placeholder="Choose a category" />
                    </Field>
                    <Field label="Number of openings">
                      <NumberInput min={0} value={j.openings} onChange={(v) => setJob(i, { openings: v })} />
                    </Field>
                    <Field label="Job type">
                      <TextInput value={j.type} onChange={(v) => setJob(i, { type: v })} placeholder="Full-time / Internship" />
                    </Field>
                    <Field label="Experience">
                      <TextInput value={j.exp} onChange={(v) => setJob(i, { exp: v })} placeholder="e.g. 2–4 years" />
                    </Field>
                    <Field label="Location" className="sm:col-span-2">
                      <TextInput value={j.location} onChange={(v) => setJob(i, { location: v })} />
                    </Field>
                    <Field label="Description" className="sm:col-span-2">
                      <TextArea rows={4} value={j.desc} onChange={(v) => setJob(i, { desc: v })} />
                    </Field>
                    <Field label="Skills" className="sm:col-span-2">
                      <StringList value={j.skills} onChange={(v) => setJob(i, { skills: v })} placeholder="e.g. Keyword Research" addLabel="Add skill" />
                    </Field>
                    <div className="sm:col-span-2">
                      <Toggle checked={j.active !== false} onChange={(v) => setJob(i, { active: v })} label="Show this job on the website" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div>
          <Card title="Categories" desc="Filter tabs on the Careers page. Tabs with no live jobs are hidden automatically.">
            <StringList value={categories} onChange={(v) => set({ categories: v })} placeholder="e.g. Marketing" addLabel="Add category" />
          </Card>
        </div>
      </div>

      <SaveBar dirty={s.dirty} saving={s.saving} onSave={s.save} onDiscard={s.discard} status={s.status} />
    </div>
  );
}
