import { adminRoute, json, readJson } from "@/server/api";
import { SLUG_RE, blogExists, listBlogsForAdmin, saveBlog } from "@/server/cms";
import { validateBlog } from "@/server/validate";

export const dynamic = "force-dynamic";

/* GET → all posts (published + drafts) */
export const GET = adminRoute(async () => json(await listBlogsForAdmin()));

/* POST { title, slug } → create a new draft post */
export const POST = adminRoute(async (request, _ctx, admin) => {
  const body = await readJson(request);
  const title = String(body.title || "").trim();
  const slug = String(body.slug || "").trim().toLowerCase();
  if (!title) return json({ error: "Please enter a title" }, 400);
  if (!SLUG_RE.test(slug)) return json({ error: "URL can only use small letters, numbers and dashes (e.g. seo-tips-2027)" }, 400);
  if (await blogExists(slug)) return json({ error: `A post with URL "/blog/${slug}" already exists` }, 400);

  const today = new Date().toISOString().slice(0, 10);
  const data = validateBlog({
    title,
    excerpt: "",
    category: "Strategy",
    publishDate: today,
    content: "Write your post here.\n\n## A heading\n\nA paragraph with **bold text** and a [link](/contact-us).",
    published: false,
    seo: { title: `${title} | Cybertricks Media`, description: "", keywords: [] },
  });
  await saveBlog(slug, data, admin.u);
  return json({ ok: true, slug });
});
