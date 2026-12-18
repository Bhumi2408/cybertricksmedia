import { adminRoute, json, readJson } from "@/server/api";
import { PAGE_KINDS, RESERVED_SLUGS, SLUG_RE, getPageForAdmin, listPagesForAdmin, pageExists, savePage } from "@/server/cms";
import { validatePage } from "@/server/validate";

export const dynamic = "force-dynamic";

/* GET → list of all service & category pages */
export const GET = adminRoute(async () => json(await listPagesForAdmin()));

/* POST { slug, kind, copyFrom? } → create a new page (copied from an existing one) */
export const POST = adminRoute(async (request, _ctx, admin) => {
  const body = await readJson(request);
  const slug = String(body.slug || "").trim().toLowerCase();
  const kind = PAGE_KINDS.includes(body.kind) ? body.kind : "service";

  if (!SLUG_RE.test(slug)) return json({ error: "URL can only use small letters, numbers and dashes (e.g. whatsapp-marketing)" }, 400);
  if (RESERVED_SLUGS.has(slug)) return json({ error: `"/${slug}" is already used by another page of the website` }, 400);
  if (await pageExists(slug)) return json({ error: `A page with URL "/${slug}" already exists` }, 400);

  const template = body.copyFrom ? await getPageForAdmin(String(body.copyFrom)) : null;
  if (!template) return json({ error: "Choose an existing page to start from" }, 400);
  const title = String(body.title || "").trim() || slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  // parent category for a service page (chosen in the form)
  let parent = template.data.parent;
  if (kind === "service" && body.parent) {
    const cat = await getPageForAdmin(String(body.parent));
    if (cat?.kind === "category") parent = { label: cat.data.eyebrow || cat.data.title, href: `/${cat.slug}` };
  }
  if (kind === "category") parent = undefined;

  const data = { ...template.data, parent, eyebrow: title, seo: { ...(template.data.seo || {}), title: `${title} | Cybertricks Media`, keywords: [] } };

  await savePage(slug, kind, validatePage({ ...data, slug }), admin.u);
  return json({ ok: true, slug });
});
