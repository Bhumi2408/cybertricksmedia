"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Plus, RotateCcw, Star, Trash2 } from "lucide-react";
import { useSection } from "../../_components/useSection";
import { ObjectFields } from "../../_components/JsonForm";
import {
  Button,
  Card,
  ErrorBox,
  Field,
  IconButton,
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

/* column highlight colours — same names as COLUMN_COLORS on the website */
const COLORS = [
  { id: "", label: "None", swatch: "bg-white ring-1 ring-line" },
  { id: "purple", label: "Purple", swatch: "bg-plum-500" },
  { id: "blue", label: "Blue", swatch: "bg-brand-500" },
  { id: "pink", label: "Pink", swatch: "bg-accent-500" },
  { id: "aqua", label: "Aqua", swatch: "bg-aqua-500" },
  { id: "amber", label: "Amber", swatch: "bg-amber-500" },
  { id: "green", label: "Green", swatch: "bg-emerald-500" },
];
const CELL_TINT = { purple: "bg-plum-50", blue: "bg-brand-50", pink: "bg-accent-50", aqua: "bg-aqua-50", amber: "bg-amber-50", green: "bg-emerald-50" };
const HEAD_TINT = { purple: "bg-plum-100", blue: "bg-brand-100", pink: "bg-accent-100", aqua: "bg-aqua-100", amber: "bg-amber-100", green: "bg-emerald-100" };

const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const swap = (arr, i, j) => {
  const a = [...arr];
  [a[i], a[j]] = [a[j], a[i]];
  return a;
};

export default function PackagesAdmin() {
  const s = useSection("packages");
  const [tab, setTab] = useState(0); // family index, or "faqs"

  if (s.loading) return <Loading />;
  if (s.error) return <ErrorBox message={s.error} onRetry={s.reload} />;

  const { sets, faqs } = s.data;
  const setSets = (next) => s.setData({ ...s.data, sets: next });
  const setFaqs = (next) => s.setData({ ...s.data, faqs: next });

  const addFamily = () => {
    const base = sets[sets.length - 1];
    const id = `family-${Date.now().toString(36)}`;
    const fresh = {
      id,
      tab: "New Family",
      title: "New Package Family",
      subtitle: "",
      instalments: false,
      legend: base?.legend || "",
      featured: null,
      plans: [{ id: "plan-1", name: "Starter", annual: 0, summary: "", highlights: [] }],
      sections: [{ title: "Pricing & Coverage", rows: [] }],
      notes: [],
    };
    setSets([...sets, fresh]);
    setTab(sets.length);
  };

  const activeIndex = typeof tab === "number" ? Math.min(tab, sets.length - 1) : null;

  return (
    <div>
      <PageHeader title="Packages" desc="Package families, plans, prices, the comparison table, terms and FAQs on the Our Packages page.">
        <Button onClick={s.resetToDefault} disabled={s.info.source === "default"}>
          <RotateCcw className="size-4" /> Restore original
        </Button>
      </PageHeader>

      <div className="mb-6 flex flex-wrap gap-2">
        {sets.map((st, i) => (
          <button
            key={st.id + i}
            type="button"
            onClick={() => setTab(i)}
            className={`rounded-xl px-4 py-2 text-[13.5px] font-semibold transition ${
              activeIndex === i ? "bg-gradient-to-r from-brand-600 to-plum-600 text-white" : "border border-line bg-white text-ink-soft hover:text-brand-700"
            }`}
          >
            {st.tab || "Untitled"}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setTab("faqs")}
          className={`rounded-xl px-4 py-2 text-[13.5px] font-semibold transition ${
            tab === "faqs" ? "bg-gradient-to-r from-brand-600 to-plum-600 text-white" : "border border-line bg-white text-ink-soft hover:text-brand-700"
          }`}
        >
          FAQs ({faqs.length})
        </button>
        <Button size="md" onClick={addFamily}>
          <Plus className="size-4" /> Add family
        </Button>
      </div>

      {tab === "faqs" ? (
        <FaqEditor faqs={faqs} onChange={setFaqs} />
      ) : (
        activeIndex !== null &&
        sets[activeIndex] && (
          <FamilyEditor
            key={activeIndex}
            set={sets[activeIndex]}
            index={activeIndex}
            count={sets.length}
            onChange={(next) => setSets(replaceAt(sets, activeIndex, next))}
            onMove={(d) => {
              setSets(move(sets, activeIndex, d));
              setTab(activeIndex + d);
            }}
            onRemove={() => {
              if (sets.length === 1) return alert("At least one package family is needed.");
              if (!window.confirm(`Delete the whole "${sets[activeIndex].tab}" family?`)) return;
              setSets(removeAt(sets, activeIndex));
              setTab(0);
            }}
          />
        )
      )}

      <SaveBar dirty={s.dirty} saving={s.saving} onSave={s.save} onDiscard={s.discard} status={s.status} />
    </div>
  );
}

/* ================= ONE FAMILY ================= */
function FamilyEditor({ set, index, count, onChange, onMove, onRemove }) {
  const patch = (p) => onChange({ ...set, ...p });
  const plans = set.plans;

  /* plan columns — keep every table row's values in line with the plans */
  const mapRows = (fn) => set.sections.map((sec) => ({ ...sec, rows: sec.rows.map((r) => fn(r)) }));
  // tableOnly = column only in the comparison table (e.g. "Customized"), not a plan card
  const addColumn = (tableOnly) => {
    const plan = tableOnly
      ? { id: `col-${Date.now().toString(36)}`, name: "New column", annual: null, summary: "", highlights: [], tableOnly: true }
      : { id: `plan-${Date.now().toString(36)}`, name: `Plan ${plans.length + 1}`, annual: null, summary: "", highlights: [] };
    onChange({
      ...set,
      plans: [...plans, plan],
      // new column starts completely blank (no ✓, no —)
      sections: mapRows(([l, v, b]) => [l, [...v, ""], ...(b ? [b] : [])]),
    });
  };
  const removePlan = (pi) => {
    if (plans.length === 1) return alert("A family needs at least one plan.");
    if (!window.confirm(`Delete the plan "${plans[pi].name}"? Its column in the comparison table is removed too.`)) return;
    onChange({
      ...set,
      plans: removeAt(plans, pi),
      featured: set.featured === plans[pi].id ? null : set.featured,
      sections: mapRows(([l, v, b]) => [l, removeAt(v, pi), ...(b ? [b] : [])]),
    });
  };
  const movePlan = (pi, d) => {
    const pj = pi + d;
    if (pj < 0 || pj >= plans.length) return;
    onChange({
      ...set,
      plans: swap(plans, pi, pj),
      sections: mapRows(([l, v, b]) => [l, swap(v, pi, pj), ...(b ? [b] : [])]),
    });
  };
  const setPlan = (pi, p) => patch({ plans: replaceAt(plans, pi, { ...plans[pi], ...p }) });
  const blankColumn = (pi) => {
    if (!window.confirm(`Make every cell of "${plans[pi].name}" blank in the comparison table?`)) return;
    patch({ sections: mapRows(([l, v, b]) => [l, replaceAt(plans.map((_, k) => v[k] ?? null), pi, ""), ...(b ? [b] : [])]) });
  };

  return (
    <div className="space-y-6">
      <Card
        title="Family details"
        actions={
          <>
            <Button size="sm" disabled={index === 0} onClick={() => onMove(-1)}>
              <ArrowLeft className="size-3.5" /> Move
            </Button>
            <Button size="sm" disabled={index === count - 1} onClick={() => onMove(1)}>
              Move <ArrowRight className="size-3.5" />
            </Button>
            <Button size="sm" variant="danger" onClick={onRemove}>
              <Trash2 className="size-3.5" /> Delete family
            </Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Tab name *">
            <TextInput value={set.tab} onChange={(v) => patch({ tab: v })} />
          </Field>
          <Field label="Title *">
            <TextInput value={set.title} onChange={(v) => patch({ title: v })} />
          </Field>
          <Field label="Subtitle">
            <TextInput value={set.subtitle} onChange={(v) => patch({ subtitle: v })} />
          </Field>
          <Field label="Recommended plan">
            <Select
              value={set.featured || ""}
              onChange={(v) => patch({ featured: v || null })}
              placeholder="— none —"
              options={plans.map((p) => ({ value: p.id, label: p.name }))}
            />
          </Field>
          <Field label="ID" hint="Internal name (digital-360, social-media, national-seo, local-seo, website, ai-services pick their icon by this)">
            <TextInput value={set.id} onChange={(v) => patch({ id: v.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} />
          </Field>
          <Field label="Price type" hint="How the plan prices are shown on the website">
            <Select
              value={set.oneTime ? "one-time" : set.monthly ? "monthly" : "yearly"}
              onChange={(v) => patch({ oneTime: v === "one-time", monthly: v === "monthly", ...(v !== "yearly" ? { instalments: false } : {}) })}
              options={[
                { value: "yearly", label: "Yearly price (e.g. marketing, SEO)" },
                { value: "one-time", label: "One-time price (e.g. websites)" },
                { value: "monthly", label: "Monthly price (e.g. AI services)" },
              ]}
            />
          </Field>
          {!set.oneTime && !set.monthly && (
            <div className="flex items-end pb-2">
              <Toggle checked={set.instalments} onChange={(v) => patch({ instalments: v })} label="Allow instalments (half-yearly / quarterly / monthly)" />
            </div>
          )}
          <Field label="Table legend" className="sm:col-span-2 lg:col-span-3">
            <TextInput value={set.legend} onChange={(v) => patch({ legend: v })} />
          </Field>
        </div>
      </Card>

      <Card
        title={`Plans & table columns (${plans.length})`}
        desc="A plan is a card on the website and a column in the comparison table. A “table only” column (e.g. Customized) appears only in the table. Prices are in INR, without GST (annual, or one-time if that switch is on above)."
        actions={
          <>
            <Button size="sm" variant="primary" onClick={() => addColumn(false)}>
              <Plus className="size-3.5" /> Add plan
            </Button>
            <Button size="sm" onClick={() => addColumn(true)}>
              <Plus className="size-3.5" /> Add table-only column
            </Button>
          </>
        }
      >
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {plans.map((p, pi) => (
            <div key={pi} className={`min-w-0 rounded-xl border p-4 ${set.featured === p.id ? "border-plum-300 bg-plum-50/40" : "border-line bg-canvas/40"}`}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-[12px] font-bold uppercase tracking-wide text-ink-mute">
                  Column {pi + 1} · {p.tableOnly ? "table only" : "plan card"}
                </span>
                <div className="flex gap-1">
                  <IconButton title="Move left" disabled={pi === 0} onClick={() => movePlan(pi, -1)}>
                    <ArrowLeft className="size-3.5" />
                  </IconButton>
                  <IconButton title="Move right" disabled={pi === plans.length - 1} onClick={() => movePlan(pi, 1)}>
                    <ArrowRight className="size-3.5" />
                  </IconButton>
                  <IconButton title="Delete plan" danger onClick={() => removePlan(pi)}>
                    <Trash2 className="size-3.5" />
                  </IconButton>
                </div>
              </div>
              <div className="space-y-3">
                <Field label={p.tableOnly ? "Column name *" : "Plan name *"}>
                  <TextInput value={p.name} onChange={(v) => setPlan(pi, { name: v })} />
                </Field>

                <button
                  type="button"
                  onClick={() => patch({ featured: set.featured === p.id ? null : p.id })}
                  className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-[12.5px] font-semibold transition ${
                    set.featured === p.id ? "border-plum-400 bg-gradient-to-r from-plum-600 to-accent-500 text-white" : "border-line bg-white text-ink-soft hover:text-plum-600"
                  }`}
                >
                  <Star className={`size-3.5 ${set.featured === p.id ? "fill-white" : ""}`} />
                  {set.featured === p.id ? "Recommended ✓ (click to remove)" : "Make this Recommended"}
                </button>

                <Field label="Highlight whole column in the table">
                  <div className="flex flex-wrap gap-1.5">
                    {COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        title={c.label}
                        onClick={() => setPlan(pi, { highlight: c.id || undefined })}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2 text-[12px] font-semibold ${
                          (p.highlight || "") === c.id ? "border-ink ring-2 ring-ink/15" : "border-line bg-white"
                        }`}
                      >
                        <span className={`size-4 rounded ${c.swatch}`} />
                        {c.label}
                      </button>
                    ))}
                  </div>
                </Field>

                <Toggle checked={!p.tableOnly} onChange={(v) => setPlan(pi, { tableOnly: !v })} label="Show as a plan card on the website" />

                {!p.tableOnly && (<>
                {p.annual === null || p.annual === undefined ? (
                  <p className="rounded-lg bg-white px-3 py-2 text-[13px] text-ink-soft ring-1 ring-line">Price: <b>Custom quote</b> (no fixed price)</p>
                ) : (
                  <Field label={set.oneTime ? "One-time price (₹)" : set.monthly ? "Monthly price (₹)" : "Annual price (₹)"} hint={inr(p.annual)}>
                    <NumberInput min={0} value={p.annual} onChange={(v) => setPlan(pi, { annual: v })} />
                  </Field>
                )}
                <Toggle
                  checked={p.annual === null || p.annual === undefined}
                  onChange={(v) => setPlan(pi, { annual: v ? null : 0 })}
                  label="Custom quote (no fixed price)"
                />
                <Field label="Short summary">
                  <TextArea rows={2} value={p.summary} onChange={(v) => setPlan(pi, { summary: v })} />
                </Field>
                <Field label="Card highlights">
                  <StringList value={p.highlights || []} onChange={(v) => setPlan(pi, { highlights: v })} addLabel="Add highlight" />
                </Field>
                <ObjectFields
                  value={p}
                  onChange={(v) => setPlan(pi, v)}
                  skip={["id", "name", "annual", "summary", "highlights", "tableOnly", "highlight"]}
                />
                </>)}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <ComparisonEditor set={set} onChange={(sections) => patch({ sections })} onAddColumn={() => addColumn(true)} onBlankColumn={blankColumn} />

      <Card title="Commercial terms & scope notes" desc="Numbered notes under the comparison table.">
        <StringList value={set.notes || []} onChange={(v) => patch({ notes: v })} multiline addLabel="Add note" />
      </Card>
    </div>
  );
}

/* ================= COMPARISON TABLE ================= */
/* A table cell: text · ✓ (true) · — (null) · blank ("") */
function CellInput({ value, onChange }) {
  const yes = value === true;
  const dash = value === null || value === undefined;
  const blank = value === "";
  return (
    <div className="flex items-center gap-1">
      <input
        value={typeof value === "string" ? value : ""}
        placeholder={yes ? "✓ Yes" : dash ? "—" : "blank"}
        onChange={(e) => onChange(e.target.value)}
        className={`h-8 w-full min-w-[80px] rounded-lg border px-2 text-[12.5px] outline-none focus:border-brand-400 ${
          yes
            ? "border-emerald-300 bg-emerald-50 placeholder:font-bold placeholder:text-emerald-700"
            : dash
            ? "border-line bg-canvas placeholder:font-bold placeholder:text-ink-mute"
            : blank
            ? "border-dashed border-line bg-white placeholder:italic placeholder:text-ink-mute/50"
            : "border-line bg-white"
        }`}
      />
      <button
        type="button"
        title="✓ Included"
        onClick={() => onChange(yes ? "" : true)}
        className={`grid size-8 shrink-0 place-items-center rounded-lg border transition ${
          yes ? "border-emerald-300 bg-emerald-500 text-white" : "border-line bg-white text-ink-mute hover:text-emerald-600"
        }`}
      >
        <Check className="size-3.5" />
      </button>
      <button
        type="button"
        title="— Not included"
        onClick={() => onChange(dash ? "" : null)}
        className={`grid size-8 shrink-0 place-items-center rounded-lg border text-[14px] font-bold transition ${
          dash ? "border-ink-mute bg-ink-mute text-white" : "border-line bg-white text-ink-mute hover:text-ink"
        }`}
      >
        –
      </button>
    </div>
  );
}

function ComparisonEditor({ set, onChange, onAddColumn, onBlankColumn }) {
  const { plans, sections } = set;
  const setSection = (si, sec) => onChange(replaceAt(sections, si, sec));
  const setRow = (si, ri, row) => setSection(si, { ...sections[si], rows: replaceAt(sections[si].rows, ri, row) });

  return (
    <Card
      title="Comparison table"
      desc="Type a value, click ✓ for “included” or – for “—”. An empty cell stays completely blank on the website. Bold rows are highlighted."
      actions={
        <>
          <Button size="sm" onClick={onAddColumn}>
            <Plus className="size-3.5" /> Add column
          </Button>
          <Button size="sm" onClick={() => onChange([...sections, { title: "New section", rows: [] }])}>
            <Plus className="size-3.5" /> Add section
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {sections.map((sec, si) => (
          <div key={si} className="overflow-hidden rounded-xl border border-line">
            <div className="flex flex-wrap items-center gap-2 bg-gradient-to-r from-brand-700 to-plum-600 px-3 py-2">
              <span className="text-[12px] font-bold text-white/70">{String(si + 1).padStart(2, "0")}</span>
              <input
                value={sec.title}
                onChange={(e) => setSection(si, { ...sec, title: e.target.value })}
                className="h-8 min-w-[200px] flex-1 rounded-lg bg-white/15 px-2 text-[13px] font-bold uppercase tracking-wide text-white outline-none placeholder:text-white/50 focus:bg-white/25"
                placeholder="Section title"
              />
              <RowControls
                index={si}
                length={sections.length}
                onMove={(d) => onChange(move(sections, si, d))}
                onRemove={() => window.confirm(`Delete the section "${sec.title}" and all its rows?`) && onChange(removeAt(sections, si))}
              />
            </div>
            <div className="max-w-full overflow-x-auto">
              <table className="w-full text-[12.5px]" style={{ minWidth: 250 + plans.length * 165 }}>
                <thead>
                  <tr className="bg-canvas text-left text-[11.5px] uppercase tracking-wide text-ink-mute">
                    <th className="w-[240px] px-2 py-2 font-semibold">Row label</th>
                    {plans.map((p, pi) => (
                      <th key={p.id} className={`px-1 py-2 font-semibold ${HEAD_TINT[p.highlight] || ""}`}>
                        <span className="flex items-center justify-between gap-1">
                          <span className="truncate">
                            {set.featured === p.id && "★ "}
                            {p.name}
                            {p.tableOnly && <span className="ml-1 normal-case text-ink-mute/70">(table only)</span>}
                          </span>
                          {si === 0 && (
                            <button type="button" onClick={() => onBlankColumn(pi)} className="rounded px-1 text-[10.5px] font-semibold normal-case text-brand-600 hover:bg-brand-50" title="Make every cell of this column blank">
                              clear
                            </button>
                          )}
                        </span>
                      </th>
                    ))}
                    <th className="px-1 py-2 text-center font-semibold">Bold</th>
                    <th className="px-2 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {sec.rows.map(([label, values, strong], ri) => (
                    <tr key={ri} className="border-t border-line">
                      <td className="px-2 py-1.5">
                        <input
                          value={label}
                          onChange={(e) => setRow(si, ri, [e.target.value, values, ...(strong ? [true] : [])])}
                          className="h-8 w-full min-w-[220px] rounded-lg border border-line px-2 outline-none focus:border-brand-400"
                        />
                      </td>
                      {plans.map((p, vi) => (
                        <td key={vi} className={`px-1 py-1.5 ${CELL_TINT[p.highlight] || ""}`}>
                          <CellInput value={values[vi] ?? null} onChange={(v) => setRow(si, ri, [label, replaceAt(plans.map((__, k) => values[k] ?? null), vi, v), ...(strong ? [true] : [])])} />
                        </td>
                      ))}
                      <td className="px-1 py-1.5 text-center">
                        <input
                          type="checkbox"
                          checked={Boolean(strong)}
                          onChange={(e) => setRow(si, ri, [label, values, ...(e.target.checked ? [true] : [])])}
                          className="size-4 accent-brand-600"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <RowControls
                          index={ri}
                          length={sec.rows.length}
                          onMove={(d) => setSection(si, { ...sec, rows: move(sec.rows, ri, d) })}
                          onRemove={() => setSection(si, { ...sec, rows: removeAt(sec.rows, ri) })}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-line bg-canvas/40 px-3 py-2">
              <Button size="sm" onClick={() => setSection(si, { ...sec, rows: [...sec.rows, ["New row", plans.map(() => "")]] })}>
                <Plus className="size-3.5" /> Add row
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ================= FAQs ================= */
function FaqEditor({ faqs, onChange }) {
  return (
    <Card
      title="Packages FAQs"
      desc="Shown at the bottom of the Our Packages page and used for Google FAQ results."
      actions={
        <Button size="sm" onClick={() => onChange([...faqs, { q: "", a: "" }])}>
          <Plus className="size-3.5" /> Add question
        </Button>
      }
    >
      <div className="space-y-4">
        {faqs.map((f, i) => (
          <div key={i} className="rounded-xl border border-line bg-canvas/40 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[12px] font-bold uppercase tracking-wide text-ink-mute">Question {i + 1}</span>
              <RowControls index={i} length={faqs.length} onMove={(d) => onChange(move(faqs, i, d))} onRemove={() => onChange(removeAt(faqs, i))} />
            </div>
            <div className="space-y-3">
              <TextInput value={f.q} onChange={(v) => onChange(replaceAt(faqs, i, { ...f, q: v }))} placeholder="Question" />
              <TextArea rows={3} value={f.a} onChange={(v) => onChange(replaceAt(faqs, i, { ...f, a: v }))} placeholder="Answer" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
