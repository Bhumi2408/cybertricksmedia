/*
 * Public endpoint the website's forms post to (in addition to Web3Forms email).
 * POST { source, fields: {Label: value}, page } → stored in the admin Lead Inbox.
 * Protection: same-origin only, size limit, honeypot, per-IP rate limit.
 */
import { NextResponse } from "next/server";
import { LEAD_SOURCES, saveLead } from "@/server/leads";
import { isDbConfigured } from "@/server/db";

export const dynamic = "force-dynamic";

const reply = (data, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 12;
const hits = new Map(); // ip → [timestamps]

function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  return list.length > MAX_PER_WINDOW;
}

function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request) {
  if (!sameOrigin(request)) return reply({ ok: false }, 403);
  if (!isDbConfigured()) return reply({ ok: false }, 503);

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || request.headers.get("x-real-ip") || "local";
  if (rateLimited(ip)) return reply({ ok: false, error: "Too many submissions — please try again later" }, 429);

  let body;
  try {
    const text = await request.text();
    if (text.length > 60_000) return reply({ ok: false }, 413);
    body = JSON.parse(text);
  } catch {
    return reply({ ok: false }, 400);
  }

  // honeypot filled → pretend it worked, store nothing
  if (body?.website || body?.botcheck || body?.fields?.botcheck) return reply({ ok: true });
  if (!Object.hasOwn(LEAD_SOURCES, body?.source)) return reply({ ok: false }, 400);

  try {
    await saveLead({ source: body.source, fields: body.fields, page: body.page, ip, ua: request.headers.get("user-agent") });
    return reply({ ok: true });
  } catch (err) {
    console.error("[leads] could not save:", err.message);
    return reply({ ok: false }, 500);
  }
}
