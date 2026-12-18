import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  checkCredentials,
  clearLoginAttempts,
  createSessionToken,
  loginBlocked,
  recordFailedLogin,
  sessionCookieOptions,
} from "@/server/auth";

export async function POST(request) {
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (loginBlocked(ip)) {
    return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  }

  let body = {};
  try {
    body = await request.json();
  } catch {}
  const username = String(body.username || "").trim();
  const password = String(body.password || "");

  if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: "Admin login is not configured on the server (.env)." }, { status: 500 });
  }

  if (!checkCredentials(username, password)) {
    recordFailedLogin(ip);
    await new Promise((r) => setTimeout(r, 400));
    return NextResponse.json({ error: "Wrong username or password" }, { status: 401 });
  }

  clearLoginAttempts(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, createSessionToken(username), sessionCookieOptions);
  return res;
}
