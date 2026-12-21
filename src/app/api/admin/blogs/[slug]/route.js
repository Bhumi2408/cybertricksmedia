import { adminRoute, json, readJson } from "@/server/api";
import { deleteBlog, getBlogForAdmin, resetBlog, saveBlog } from "@/server/cms";
import { validateBlog } from "@/server/validate";

export const dynamic = "force-dynamic";

export const GET = adminRoute(async (_req, { params }) => {
  const { slug } = await params;
  const post = await getBlogForAdmin(slug);
  return post ? json(post) : json({ error: "Post not found" }, 404);
});

/* PUT { data } → save post */
export const PUT = adminRoute(async (request, { params }, admin) => {
  const { slug } = await params;
  if (!(await getBlogForAdmin(slug))) return json({ error: "Post not found" }, 404);
  const body = await readJson(request);
  await saveBlog(slug, validateBlog(body.data), admin.u);
  return json({ ok: true, ...(await getBlogForAdmin(slug)) });
});

/* DELETE → remove post · DELETE ?reset=1 → undo all changes (built-in posts, also restores a deleted one) */
export const DELETE = adminRoute(async (request, { params }, admin) => {
  const { slug } = await params;
  if (new URL(request.url).searchParams.get("reset")) {
    await resetBlog(slug);
    return json({ ok: true });
  }
  if (!(await getBlogForAdmin(slug))) return json({ error: "Post not found" }, 404);
  await deleteBlog(slug, admin.u);
  return json({ ok: true });
});
