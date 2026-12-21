import { adminRoute } from "@/server/api";
import { LEAD_SOURCES, exportLeads } from "@/server/leads";

export const dynamic = "force-dynamic";

/* CSV cell — quoted, and protected against spreadsheet formula injection */
const cell = (v) => {
  let s = v === undefined || v === null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

/* GET ?source=&status=&q= → leads.csv (opens in Excel / Google Sheets) */
export const GET = adminRoute(async (request) => {
  const sp = new URL(request.url).searchParams;
  const items = await exportLeads({ source: sp.get("source"), status: sp.get("status"), q: sp.get("q") });
  const extra = [...new Set(items.flatMap((l) => Object.keys(l.fields || {})))];
  const head = ["Date", "Source", "Status", "Name", "Email", "Phone", "Page", ...extra];
  const rows = items.map((l) => [
    new Date(l.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
    LEAD_SOURCES[l.source] || l.source,
    l.status,
    l.name,
    l.email,
    l.phone,
    l.page,
    ...extra.map((k) => l.fields?.[k] ?? ""),
  ]);
  const csv = "\uFEFF" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  const name = `leads-${sp.get("source") || "all"}-${new Date().toISOString().slice(0, 10)}.csv`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
});
