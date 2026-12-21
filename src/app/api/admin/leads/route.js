import { adminRoute, json, readJson } from "@/server/api";
import { LEAD_SOURCES, LEAD_STATUSES, deleteLeads, listLeads, setLeadStatus, unreadLeads } from "@/server/leads";
import { ValidationError } from "@/server/validate";

export const dynamic = "force-dynamic";

/* GET ?source=&status=&q=&page=  → leads + counts ·  GET ?count=1 → { unread } (sidebar badge) */
export const GET = adminRoute(async (request) => {
  const sp = new URL(request.url).searchParams;
  if (sp.get("count")) return json({ unread: await unreadLeads() });
  const page = Math.max(1, parseInt(sp.get("page") || "1", 10) || 1);
  const data = await listLeads({ source: sp.get("source"), status: sp.get("status"), q: sp.get("q"), page });
  return json({ ...data, sources: LEAD_SOURCES });
});

/* PATCH { ids: [...], status: "new" | "read" | "done" } */
export const PATCH = adminRoute(async (request) => {
  const body = await readJson(request);
  if (!LEAD_STATUSES.includes(body.status)) throw new ValidationError("Unknown status");
  return json({ ok: true, updated: await setLeadStatus(body.ids, body.status) });
});

/* DELETE { ids: [...] } */
export const DELETE = adminRoute(async (request) => {
  const body = await readJson(request);
  if (!Array.isArray(body.ids) || !body.ids.length) throw new ValidationError("Nothing selected");
  return json({ ok: true, deleted: await deleteLeads(body.ids) });
});
