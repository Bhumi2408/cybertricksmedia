import { NextResponse } from "next/server";
import { getAdmin } from "./auth";
import { ValidationError } from "./validate";

export const json = (data, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

/* Same-origin check for requests that change data (extra CSRF protection on top of SameSite cookies) */
function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin fetches from older browsers may omit it
  try {
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/*
 * Wraps an admin API handler: checks login + origin, turns errors into JSON.
 * handler(request, ctx, admin) → Response
 */
export function adminRoute(handler) {
  return async (request, ctx) => {
    try {
      if (request.method !== "GET" && !sameOrigin(request)) return json({ error: "Bad origin" }, 403);
      const admin = await getAdmin();
      if (!admin) return json({ error: "Please log in again" }, 401);
      return await handler(request, ctx, admin);
    } catch (err) {
      if (err instanceof ValidationError) return json({ error: err.message }, 400);
      console.error("[admin api]", err);
      const dbDown = /ECONNREFUSED|Server selection timed out|MONGODB_URI/i.test(String(err?.message));
      return json({ error: dbDown ? "Database is not reachable. Check MONGODB_URI and that MongoDB is running." : "Something went wrong" }, 500);
    }
  };
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    throw new ValidationError("Invalid JSON body");
  }
}
