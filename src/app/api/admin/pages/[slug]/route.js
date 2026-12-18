import { adminRoute, json, readJson } from "@/server/api";
import { PAGE_KINDS, deletePage, getPageForAdmin, resetPage, savePage } from "@/server/cms";
import { validatePage } from "@/server/validate";

export const dynamic = "force-dynamic";

export const GET = adminRoute(async (_req, { params }) => {
  const { slug } = await params;
  const page = await getPageForAdmin(slug);
  return page ? json(page) : json({ error: "Page not found" }, 404);
});

/* PUT { data } → save page */
export const PUT = adminRoute(async (request, { params }, admin) => {
  const { slug } = await params;
  const current = await getPageForAdmin(slug);
  if (!current) return json({ error: "Page not found" }, 404);
  const body = await readJson(request);
  const kind = PAGE_KINDS.includes(body.kind) ? body.kind : current.kind;
  await savePage(slug, kind, validatePage(body.data), admin.u);
  return json({ ok: true, ...(await getPageForAdmin(slug)) });
});

/* DELETE → remove page · DELETE ?reset=1 → undo all changes (built-in pages) */
export const DELETE = adminRoute(async (request, { params }, admin) => {
  const { slug } = await params;
  if (new URL(request.url).searchParams.get("reset")) {
    await resetPage(slug);
    return json({ ok: true });
  }
  if (!(await getPageForAdmin(slug))) return json({ error: "Page not found" }, 404);
  await deletePage(slug, admin.u);
  return json({ ok: true });
});
