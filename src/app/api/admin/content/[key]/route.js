import { adminRoute, json, readJson } from "@/server/api";
import { getSectionForAdmin, isSectionKey, resetSection, saveSection } from "@/server/cms";
import { validateSection } from "@/server/validate";

export const dynamic = "force-dynamic";

/* GET /api/admin/content/jobs → current data */
export const GET = adminRoute(async (_req, { params }) => {
  const { key } = await params;
  if (!isSectionKey(key)) return json({ error: "Not found" }, 404);
  return json(await getSectionForAdmin(key));
});

/* PUT → save */
export const PUT = adminRoute(async (request, { params }, admin) => {
  const { key } = await params;
  if (!isSectionKey(key)) return json({ error: "Not found" }, 404);
  const body = await readJson(request);
  const data = validateSection(key, body.data);
  await saveSection(key, data, admin.u);
  return json({ ok: true, ...(await getSectionForAdmin(key)) });
});

/* DELETE → go back to the original website content */
export const DELETE = adminRoute(async (_req, { params }) => {
  const { key } = await params;
  if (!isSectionKey(key)) return json({ error: "Not found" }, 404);
  await resetSection(key);
  return json({ ok: true, ...(await getSectionForAdmin(key)) });
});
