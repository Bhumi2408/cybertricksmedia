/*
 * Lead inbox — every form on the website (contact, careers, chatbot, packages, award show,
 * payments) also stores its submission here, so the admin panel shows all
 * enquiries in one place. Emails via Web3Forms keep working as before.
 *
 * "leads" collection → { source, name, email, phone, fields: {Label: value}, page, status, createdAt, ip, text }
 */
import { ObjectId } from "mongodb";
import { getDb } from "./db";

export const LEAD_SOURCES = {
  contact: "Contact Us",
  career: "Career / Job",
  chatbot: "Chatbot",
  "package-quote": "Package Quote",
  "package-unlock": "Package Details",
  "award-show": "Award Show",
  payment: "Payment",
};
export const LEAD_STATUSES = ["new", "read", "done"];

const MAX_FIELDS = 60;
const MAX_VALUE = 5000;

let indexed = false;
async function leads() {
  const db = await getDb();
  const col = db.collection("leads");
  if (!indexed) {
    indexed = true;
    col.createIndexes([{ key: { createdAt: -1 } }, { key: { source: 1, createdAt: -1 } }, { key: { status: 1 } }]).catch(() => {
      indexed = false;
    });
  }
  return col;
}

/* Turn whatever a form sent into a flat { "Label": "text" } object */
export function cleanFields(input) {
  const out = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return out;
  for (const [rawKey, rawVal] of Object.entries(input).slice(0, MAX_FIELDS)) {
    const key = String(rawKey).replace(/[$.]/g, " ").trim().slice(0, 80);
    if (!key) continue;
    let val = Array.isArray(rawVal) ? rawVal.join(", ") : rawVal;
    if (val === null || val === undefined || typeof val === "object") continue;
    val = String(val).trim().slice(0, MAX_VALUE);
    if (val) out[key] = val;
  }
  return out;
}

/* Find name / email / phone among the form's fields, whatever they're called */
function pick(fields, patterns) {
  for (const [k, v] of Object.entries(fields)) if (patterns.some((p) => p.test(k))) return v;
  return "";
}

export async function saveLead({ source, fields, page = "", ip = "", ua = "" }) {
  const f = cleanFields(fields);
  const doc = {
    source: Object.hasOwn(LEAD_SOURCES, source) ? source : "contact",
    name: pick(f, [/^(full )?name$/i, /contact person/i, /^first.?name/i, /name/i]).slice(0, 200),
    email: pick(f, [/e-?mail/i]).slice(0, 200),
    phone: pick(f, [/phone|mobile|whatsapp|contact no/i]).slice(0, 40),
    fields: f,
    page: String(page || "").slice(0, 300),
    status: "new",
    createdAt: new Date(),
    ip: String(ip || "").slice(0, 60),
    ua: String(ua || "").slice(0, 300),
  };
  doc.text = [doc.name, doc.email, doc.phone, ...Object.values(f)].join(" ").toLowerCase().slice(0, 20000);
  const col = await leads();
  const r = await col.insertOne(doc);
  return r.insertedId;
}

/* ---------- admin ---------- */
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function buildFilter({ source, status, q }) {
  const filter = {};
  if (source && Object.hasOwn(LEAD_SOURCES, source)) filter.source = source;
  if (status && LEAD_STATUSES.includes(status)) filter.status = status;
  const term = String(q || "").trim().toLowerCase().slice(0, 100);
  if (term) filter.text = { $regex: escapeRe(term) };
  return filter;
}

const toClient = (d) => ({
  id: String(d._id),
  source: d.source,
  name: d.name,
  email: d.email,
  phone: d.phone,
  fields: d.fields,
  page: d.page,
  status: d.status,
  createdAt: d.createdAt,
});

export async function listLeads({ source, status, q, page = 1, limit = 30 }) {
  const col = await leads();
  const filter = buildFilter({ source, status, q });
  const skip = (Math.max(1, page) - 1) * limit;
  const [items, total, bySource, unread] = await Promise.all([
    col.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
    col.countDocuments(filter),
    col.aggregate([{ $group: { _id: "$source", n: { $sum: 1 }, unread: { $sum: { $cond: [{ $eq: ["$status", "new"] }, 1, 0] } } } }]).toArray(),
    col.countDocuments({ status: "new" }),
  ]);
  const counts = Object.fromEntries(bySource.map((b) => [b._id, { total: b.n, unread: b.unread }]));
  return { leads: items.map(toClient), total, counts, unread, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function unreadLeads() {
  const col = await leads();
  return col.countDocuments({ status: "new" });
}

const toIds = (ids) =>
  (Array.isArray(ids) ? ids : [ids])
    .slice(0, 500)
    .filter((id) => ObjectId.isValid(String(id)))
    .map((id) => new ObjectId(String(id)));

export async function setLeadStatus(ids, status) {
  if (!LEAD_STATUSES.includes(status)) throw new Error("Bad status");
  const col = await leads();
  const r = await col.updateMany({ _id: { $in: toIds(ids) } }, { $set: { status, updatedAt: new Date() } });
  return r.modifiedCount;
}

export async function deleteLeads(ids) {
  const col = await leads();
  const r = await col.deleteMany({ _id: { $in: toIds(ids) } });
  return r.deletedCount;
}

export async function exportLeads(params) {
  const col = await leads();
  const items = await col.find(buildFilter(params)).sort({ createdAt: -1 }).limit(10000).toArray();
  return items.map(toClient);
}
