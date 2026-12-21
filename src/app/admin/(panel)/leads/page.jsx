"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCheck, ChevronDown, ChevronLeft, ChevronRight, Download, ExternalLink, Inbox, Mail, MailOpen, Phone, RefreshCw, Search, Trash2 } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { Badge, Button, ErrorBox, Loading, PageHeader, TextInput, api } from "../../_components/ui";

const STATUS = {
  new: { label: "New", tone: "green" },
  read: { label: "Seen", tone: "neutral" },
  done: { label: "Done", tone: "brand" },
};
const SOURCE_TONE = {
  contact: "bg-brand-50 text-brand-700",
  career: "bg-amber-50 text-amber-700",
  chatbot: "bg-aqua-50 text-aqua-700",
  "package-quote": "bg-plum-50 text-plum-700",
  "package-unlock": "bg-plum-50 text-plum-600",
  "award-show": "bg-accent-50 text-accent-700",
  payment: "bg-green-50 text-green-700",
};

const when = (d) => {
  const t = new Date(d);
  const mins = Math.round((Date.now() - t.getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  if (mins < 60 * 24) return `${Math.round(mins / 60)} h ago`;
  if (mins < 60 * 24 * 7) return `${Math.round(mins / 1440)} d ago`;
  return t.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};
const full = (d) => new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
const digits = (p = "") => p.replace(/\D/g, "");
const waNumber = (p) => {
  const d = digits(p);
  return d.length === 10 ? `91${d}` : d;
};

export default function LeadInbox() {
  const [source, setSource] = useState("");
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(null);
  const [sel, setSel] = useState(new Set());

  // search after typing stops
  useEffect(() => {
    const t = setTimeout(() => {
      setTerm(q);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  const params = new URLSearchParams({ ...(source && { source }), ...(status && { status }), ...(term && { q: term }) });

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const qs = new URLSearchParams({ ...(source && { source }), ...(status && { status }), ...(term && { q: term }), page: String(page) });
      setData(await api(`/api/admin/leads?${qs}`));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }, [source, status, term, page]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load from the API when filters change
    load();
    setSel(new Set());
  }, [load]);

  const notifyBadge = () => window.dispatchEvent(new Event("ctm-leads-changed"));

  const setLeadStatus = async (ids, st) => {
    await api("/api/admin/leads", { method: "PATCH", body: { ids, status: st } });
    setData((d) => d && { ...d, leads: d.leads.map((l) => (ids.includes(l.id) ? { ...l, status: st } : l)) });
    notifyBadge();
  };

  const remove = async (ids) => {
    if (!window.confirm(ids.length === 1 ? "Delete this lead permanently?" : `Delete ${ids.length} leads permanently?`)) return;
    await api("/api/admin/leads", { method: "DELETE", body: { ids } });
    setSel(new Set());
    setOpen(null);
    notifyBadge();
    load();
  };

  const toggleOpen = (l) => {
    const next = open === l.id ? null : l.id;
    setOpen(next);
    if (next && l.status === "new") setLeadStatus([l.id], "read").catch(() => {});
  };

  if (error && !data) return <ErrorBox message={error} onRetry={load} />;
  if (!data) return <Loading />;

  const sources = data.sources || {};
  const totalAll = Object.values(data.counts).reduce((n, c) => n + c.total, 0);
  const unreadAll = Object.values(data.counts).reduce((n, c) => n + c.unread, 0);
  const allSelected = data.leads.length > 0 && data.leads.every((l) => sel.has(l.id));
  const ids = [...sel];

  const tab = (key, label, c) => (
    <button
      key={key || "all"}
      type="button"
      onClick={() => {
        setSource(key);
        setPage(1);
        setOpen(null);
      }}
      className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition ${
        source === key ? "bg-gradient-to-r from-brand-600 to-plum-600 text-white shadow" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-700"
      }`}
    >
      {label}
      <span className={`rounded-full px-1.5 text-[11px] ${source === key ? "bg-white/20" : "bg-canvas"}`}>{c?.total || 0}</span>
      {c?.unread > 0 && <span className="size-2 rounded-full bg-green-500" title={`${c.unread} new`} />}
    </button>
  );

  return (
    <div className="pb-16">
      <PageHeader title="Lead Inbox" desc="Every enquiry submitted on the website — contact form, careers, chatbot, packages, award show and payments. Emails still arrive as before.">
        <Button onClick={load} disabled={busy}>
          <RefreshCw className={`size-4 ${busy ? "animate-spin" : ""}`} /> Refresh
        </Button>
        <a
          href={`/api/admin/leads/export?${params}`}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-4 text-[13.5px] font-semibold text-ink-soft hover:border-brand-300 hover:text-brand-700"
        >
          <Download className="size-4" /> Export CSV
        </a>
      </PageHeader>

      {/* source tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {tab("", "All", { total: totalAll, unread: unreadAll })}
        {Object.entries(sources).map(([k, label]) => tab(k, label, data.counts[k]))}
      </div>

      {/* filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-mute" />
          <TextInput value={q} onChange={setQ} placeholder="Search name, phone, email, message…" className="pl-9" />
        </div>
        <div className="flex rounded-xl bg-white p-1 ring-1 ring-line">
          {[["", "All"], ["new", "New"], ["read", "Seen"], ["done", "Done"]].map(([k, label]) => (
            <button
              key={k || "all"}
              type="button"
              onClick={() => {
                setStatus(k);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-[13px] font-semibold ${status === k ? "bg-brand-50 text-brand-700" : "text-ink-mute hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-[13px] text-ink-mute">{data.total} lead{data.total === 1 ? "" : "s"}</span>
      </div>

      {/* bulk actions */}
      {sel.size > 0 && (
        <div className="sticky top-16 z-30 mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5">
          <span className="mr-2 text-[13px] font-semibold text-brand-700">{sel.size} selected</span>
          <Button size="sm" onClick={() => setLeadStatus(ids, "read")}>
            <MailOpen className="size-3.5" /> Mark seen
          </Button>
          <Button size="sm" onClick={() => setLeadStatus(ids, "done")}>
            <CheckCheck className="size-3.5" /> Mark done
          </Button>
          <Button size="sm" onClick={() => setLeadStatus(ids, "new")}>
            <Mail className="size-3.5" /> Mark new
          </Button>
          <Button size="sm" variant="danger" onClick={() => remove(ids)}>
            <Trash2 className="size-3.5" /> Delete
          </Button>
          <button type="button" onClick={() => setSel(new Set())} className="ml-auto text-[12.5px] font-semibold text-ink-mute hover:text-ink">
            Clear
          </button>
        </div>
      )}

      {/* list */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {data.leads.length > 0 && (
          <label className="flex items-center gap-3 border-b border-line bg-canvas/60 px-4 py-2 text-[12px] font-semibold uppercase tracking-wide text-ink-mute">
            <input type="checkbox" checked={allSelected} onChange={() => setSel(allSelected ? new Set() : new Set(data.leads.map((l) => l.id)))} className="size-4 accent-brand-600" />
            Select all on this page
          </label>
        )}

        {data.leads.map((l) => {
          const isOpen = open === l.id;
          const title = l.name || l.email || l.phone || "(no name)";
          return (
            <div key={l.id} className={`border-b border-line last:border-0 ${l.status === "new" ? "bg-green-50/40" : ""}`}>
              <div className="flex items-center gap-3 px-4 py-3">
                <input
                  type="checkbox"
                  checked={sel.has(l.id)}
                  onChange={() => {
                    const n = new Set(sel);
                    n.has(l.id) ? n.delete(l.id) : n.add(l.id);
                    setSel(n);
                  }}
                  className="size-4 shrink-0 accent-brand-600"
                  aria-label={`Select ${title}`}
                />
                <button type="button" onClick={() => toggleOpen(l)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <span className={`size-2 shrink-0 rounded-full ${l.status === "new" ? "bg-green-500" : "bg-transparent"}`} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className={`truncate text-[14.5px] ${l.status === "new" ? "font-extrabold text-ink" : "font-semibold text-ink-soft"}`}>{title}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${SOURCE_TONE[l.source] || "bg-canvas text-ink-soft"}`}>{sources[l.source] || l.source}</span>
                      {l.status === "done" && <Badge tone="brand">Done</Badge>}
                    </span>
                    <span className="mt-0.5 block truncate text-[12.5px] text-ink-mute">
                      {[l.phone, l.email, l.fields?.Message || l.fields?.Service || l.fields?.Position || l.fields?.Plan].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-[12px] text-ink-mute sm:block" title={full(l.createdAt)}>
                    {when(l.createdAt)}
                  </span>
                  <ChevronDown className={`size-4 shrink-0 text-ink-mute transition ${isOpen ? "rotate-180" : ""}`} />
                </button>
              </div>

              {isOpen && (
                <div className="border-t border-line bg-canvas/50 px-4 py-4 sm:px-12">
                  <div className="mb-4 flex flex-wrap gap-2">
                    {l.phone && (
                      <>
                        <a href={`tel:${digits(l.phone)}`} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-[13px] font-semibold text-brand-700 ring-1 ring-line hover:ring-brand-300">
                          <Phone className="size-3.5" /> Call
                        </a>
                        <a href={`https://wa.me/${waNumber(l.phone)}`} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-[13px] font-semibold text-green-700 ring-1 ring-line hover:ring-green-300">
                          <FontAwesomeIcon icon={faWhatsapp} className="h-3.5 w-3.5" /> WhatsApp
                        </a>
                      </>
                    )}
                    {l.email && (
                      <a href={`mailto:${l.email}`} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-[13px] font-semibold text-brand-700 ring-1 ring-line hover:ring-brand-300">
                        <Mail className="size-3.5" /> Email
                      </a>
                    )}
                    <span className="mx-1 hidden h-9 w-px bg-line sm:block" />
                    {Object.entries(STATUS).map(([k, s]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setLeadStatus([l.id], k)}
                        className={`h-9 rounded-xl px-3 text-[13px] font-semibold ring-1 ${l.status === k ? "bg-brand-600 text-white ring-brand-600" : "bg-white text-ink-soft ring-line hover:ring-brand-300"}`}
                      >
                        {s.label}
                      </button>
                    ))}
                    <Button size="sm" variant="danger" onClick={() => remove([l.id])} className="h-9">
                      <Trash2 className="size-3.5" /> Delete
                    </Button>
                  </div>

                  <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                    {Object.entries(l.fields || {}).map(([k, v]) => (
                      <div key={k} className={v.length > 80 ? "sm:col-span-2" : ""}>
                        <dt className="text-[11.5px] font-bold uppercase tracking-wide text-ink-mute">{k}</dt>
                        <dd className="mt-0.5 whitespace-pre-wrap break-words text-[14px] text-ink">
                          {/^https?:\/\//i.test(v) ? (
                            <a href={v} target="_blank" rel="noreferrer noopener" className="text-brand-700 underline">
                              {v}
                            </a>
                          ) : (
                            v
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-ink-mute">
                    <span>Received {full(l.createdAt)}</span>
                    {l.page && (
                      <a href={l.page} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-brand-700">
                        from {l.page} <ExternalLink className="size-3" />
                      </a>
                    )}
                  </p>
                </div>
              )}
            </div>
          );
        })}

        {!data.leads.length && (
          <div className="grid place-items-center px-6 py-16 text-center">
            <Inbox className="size-10 text-ink-mute/50" />
            <p className="mt-3 text-[15px] font-semibold text-ink">No leads here yet</p>
            <p className="mt-1 text-[13px] text-ink-mute">New enquiries from the website will show up here automatically.</p>
          </div>
        )}
      </div>

      {/* pagination */}
      {data.pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <Button size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            <ChevronLeft className="size-4" /> Newer
          </Button>
          <span className="text-[13px] text-ink-mute">
            Page {page} of {data.pages}
          </span>
          <Button size="sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
            Older <ChevronRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
