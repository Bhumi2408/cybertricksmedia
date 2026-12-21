/*
 * Site content store (MongoDB) with safe fallbacks.
 *
 * - "content" collection: one document per section  → { _id: "jobs" | "gallery" | "contact" | "packages" | "home" | "clients", data }
 * - "pages" collection:   one document per service / category page → { _id: slug, kind, data, deleted? }
 * - "blogs" collection:   one document per blog post → { _id: slug, data, deleted? }
 *
 * Nothing saved yet (or database unreachable) → the original data from src/app/data/* is used,
 * so the website never breaks because of the admin panel.
 */
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { getDb, isDbConfigured } from "./db";
import { JOBS, JOB_CATEGORIES } from "@/app/data/jobs";
import { GALLERY_CATEGORIES, GALLERY_ITEMS, GALLERY_STACK } from "@/app/data/gallery";
import { DEFAULT_CONTACT } from "@/app/data/contact";
import { PACKAGE_FAQS, PACKAGE_SETS } from "@/app/data/packages";
import { SERVICE_PAGES } from "@/app/data/servicePages";
import { CATEGORIES } from "@/app/data/serviceCategories";
import { ABOUT_STATS, SCORECARD } from "@/app/data/home";
import { CLIENTS } from "@/app/data/clients";
import { BLOGS } from "@/app/data/blogs";

const TAG = "cms";
const clone = (v) => JSON.parse(JSON.stringify(v));

/* ================= SECTIONS ================= */
const DEFAULTS = {
  jobs: () => ({ categories: JOB_CATEGORIES, jobs: JOBS }),
  gallery: () => ({ categories: GALLERY_CATEGORIES, items: GALLERY_ITEMS, stack: GALLERY_STACK }),
  contact: () => DEFAULT_CONTACT,
  packages: () => ({ sets: PACKAGE_SETS, faqs: PACKAGE_FAQS }),
  home: () => ({ aboutStats: ABOUT_STATS, scorecard: SCORECARD }),
  clients: () => ({ clients: CLIENTS }),
};
export const SECTION_KEYS = Object.keys(DEFAULTS);

/*
 * New package families added in code (e.g. "AI Services") must also appear on a live site whose
 * packages were already saved in the database — without re-uploading the database.
 * The saved doc remembers which built-in families existed when it was last saved (knownSets);
 * any built-in family that is newer than that, and missing from the doc, is added automatically.
 * A family the admin deleted stays deleted (it is in knownSets).
 */
function withNewPackageSets(data) {
  if (!data || !Array.isArray(data.sets)) return data;
  const known = new Set(Array.isArray(data.knownSets) ? data.knownSets : []);
  const have = new Set(data.sets.map((s) => s.id));
  const missing = PACKAGE_SETS.map((s, i) => [s, i]).filter(([s]) => !have.has(s.id) && !known.has(s.id));
  if (!missing.length) return data;
  const sets = [...data.sets];
  for (const [s, i] of missing) sets.splice(Math.min(i, sets.length), 0, clone(s));
  return { ...data, sets };
}
const AFTER_READ = { packages: withNewPackageSets };
const afterRead = (key, data) => (data && AFTER_READ[key] ? AFTER_READ[key](data) : data);
export const isSectionKey = (k) => Object.hasOwn(DEFAULTS, k);

const readSectionCached = unstable_cache(
  async (key) => {
    const db = await getDb();
    const doc = await db.collection("content").findOne({ _id: key });
    return doc ? doc.data : null;
  },
  ["cms-section-v1"],
  { tags: [TAG], revalidate: 300 },
);

/* For the website (cached) */
export async function getSection(key) {
  if (!isSectionKey(key)) throw new Error(`Unknown section "${key}"`);
  if (!isDbConfigured()) return DEFAULTS[key]();
  try {
    return afterRead(key, await readSectionCached(key)) ?? DEFAULTS[key]();
  } catch (err) {
    console.error(`[cms] could not read "${key}", using defaults:`, err.message);
    return DEFAULTS[key]();
  }
}

/* For the admin panel (always fresh) */
export async function getSectionForAdmin(key) {
  const db = await getDb();
  const doc = await db.collection("content").findOne({ _id: key });
  return {
    data: doc ? afterRead(key, doc.data) : clone(DEFAULTS[key]()),
    source: doc ? "database" : "default",
    updatedAt: doc?.updatedAt || null,
    updatedBy: doc?.updatedBy || null,
  };
}

export async function saveSection(key, data, user) {
  const db = await getDb();
  const prev = await db.collection("content").findOne({ _id: key });
  if (prev) {
    await db.collection("history").insertOne({ type: "section", key, data: prev.data, savedAt: new Date() });
  }
  await db
    .collection("content")
    .updateOne({ _id: key }, { $set: { data: key === "packages" ? { ...data, knownSets: PACKAGE_SETS.map((s) => s.id) } : data, updatedAt: new Date(), updatedBy: user } }, { upsert: true });
  refreshSite();
}

export async function resetSection(key) {
  const db = await getDb();
  await db.collection("content").deleteOne({ _id: key });
  refreshSite();
}

/* ================= SERVICE / CATEGORY PAGES ================= */
export const PAGE_KINDS = ["service", "category"];
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/* top-level routes that already exist — a page can't use these slugs */
export const RESERVED_SLUGS = new Set([
  "about-us", "admin", "api", "award-show", "awards-recognition", "blog", "cancellation-refund-policy",
  "contact-us", "gallery", "how-to-pay", "job-openings", "llms.txt", "our-packages", "press-release",
  "privacy-policy", "robots.txt", "services", "shipping-policy", "sitemap.xml", "solutions",
  "success-stories", "terms-conditions", "thank-you", "uploads",
]);

const defaultKind = (slug) =>
  Object.hasOwn(CATEGORIES, slug) ? "category" : Object.hasOwn(SERVICE_PAGES, slug) ? "service" : null;

const readPagesCached = unstable_cache(
  async () => {
    const db = await getDb();
    const docs = await db.collection("pages").find({}).toArray();
    return docs.map((d) => ({ slug: d._id, kind: d.kind, data: d.data, deleted: Boolean(d.deleted) }));
  },
  ["cms-pages-v1"],
  { tags: [TAG], revalidate: 300 },
);

function mergePages(docs) {
  const categories = { ...CATEGORIES };
  const services = { ...SERVICE_PAGES };
  for (const d of docs) {
    delete categories[d.slug];
    delete services[d.slug];
    if (d.deleted) continue;
    (d.kind === "category" ? categories : services)[d.slug] = { ...d.data, slug: d.slug };
  }
  return { categories, services };
}

/* For the website (cached): { categories: {slug: data}, services: {slug: data} } */
export async function getPages() {
  if (!isDbConfigured()) return { categories: CATEGORIES, services: SERVICE_PAGES };
  try {
    return mergePages(await readPagesCached());
  } catch (err) {
    console.error("[cms] could not read pages, using defaults:", err.message);
    return { categories: CATEGORIES, services: SERVICE_PAGES };
  }
}

/* ---------- admin ---------- */
async function pageDocs() {
  const db = await getDb();
  return db.collection("pages").find({}).toArray();
}

export async function listPagesForAdmin() {
  const docs = await pageDocs();
  const byId = new Map(docs.map((d) => [d._id, d]));
  const merged = mergePages(docs.map((d) => ({ slug: d._id, kind: d.kind, data: d.data, deleted: d.deleted })));
  const rows = [];
  for (const [kind, map] of [["category", merged.categories], ["service", merged.services]]) {
    for (const [slug, data] of Object.entries(map)) {
      const doc = byId.get(slug);
      rows.push({
        slug,
        kind,
        title: data.eyebrow || data.title || slug,
        parent: data.parent?.label || "",
        source: !doc ? "default" : defaultKind(slug) ? "edited" : "new",
        updatedAt: doc?.updatedAt || null,
      });
    }
  }
  const deleted = docs
    .filter((d) => d.deleted && defaultKind(d._id))
    .map((d) => ({ slug: d._id, kind: defaultKind(d._id), title: (CATEGORIES[d._id] || SERVICE_PAGES[d._id])?.eyebrow || d._id }));
  rows.sort((a, b) => (a.kind === b.kind ? a.title.localeCompare(b.title) : a.kind === "category" ? -1 : 1));
  return { pages: rows, deleted };
}

export async function getPageForAdmin(slug) {
  const db = await getDb();
  const doc = await db.collection("pages").findOne({ _id: slug });
  if (doc && !doc.deleted) return { slug, kind: doc.kind, data: doc.data, source: defaultKind(slug) ? "edited" : "new" };
  if (doc?.deleted) return null;
  const kind = defaultKind(slug);
  if (!kind) return null;
  return { slug, kind, data: clone(kind === "category" ? CATEGORIES[slug] : SERVICE_PAGES[slug]), source: "default" };
}

export async function pageExists(slug) {
  return Boolean(await getPageForAdmin(slug));
}

export async function savePage(slug, kind, data, user) {
  const db = await getDb();
  const prev = await db.collection("pages").findOne({ _id: slug });
  if (prev && !prev.deleted) {
    await db.collection("history").insertOne({ type: "page", key: slug, data: prev.data, savedAt: new Date() });
  }
  await db.collection("pages").updateOne(
    { _id: slug },
    { $set: { kind, data: { ...data, slug }, deleted: false, updatedAt: new Date(), updatedBy: user } },
    { upsert: true },
  );
  refreshSite();
}

export async function deletePage(slug, user) {
  const db = await getDb();
  if (defaultKind(slug)) {
    // built-in page: keep a "deleted" marker so it stays hidden
    await db.collection("pages").updateOne(
      { _id: slug },
      { $set: { kind: defaultKind(slug), deleted: true, updatedAt: new Date(), updatedBy: user } },
      { upsert: true },
    );
  } else {
    await db.collection("pages").deleteOne({ _id: slug });
  }
  refreshSite();
}

/* Undo all admin changes to a built-in page (also restores a deleted one) */
export async function resetPage(slug) {
  const db = await getDb();
  await db.collection("pages").deleteOne({ _id: slug });
  refreshSite();
}

/* ================= BLOG POSTS ================= */
const DEFAULT_BLOGS = Object.fromEntries(BLOGS.map((b) => [b.slug, b]));
const isDefaultBlog = (slug) => Object.hasOwn(DEFAULT_BLOGS, slug);
const blogSortKey = (b) => b.publishDate || "";

const readBlogsCached = unstable_cache(
  async () => {
    const db = await getDb();
    const docs = await db.collection("blogs").find({}).toArray();
    return docs.map((d) => ({ slug: d._id, data: d.data, deleted: Boolean(d.deleted) }));
  },
  ["cms-blogs-v1"],
  { tags: [TAG], revalidate: 300 },
);

function mergeBlogs(docs) {
  const map = { ...DEFAULT_BLOGS };
  for (const d of docs) {
    delete map[d.slug];
    if (!d.deleted) map[d.slug] = { ...d.data, slug: d.slug };
  }
  return Object.values(map).sort((a, b) => blogSortKey(b).localeCompare(blogSortKey(a)));
}

/* For the website (cached): published posts, newest first */
export async function getBlogs() {
  let all;
  if (!isDbConfigured()) all = mergeBlogs([]);
  else {
    try {
      all = mergeBlogs(await readBlogsCached());
    } catch (err) {
      console.error("[cms] could not read blogs, using defaults:", err.message);
      all = mergeBlogs([]);
    }
  }
  return all.filter((b) => b.published !== false);
}

export async function getBlog(slug) {
  return (await getBlogs()).find((b) => b.slug === slug) || null;
}

/* ---------- admin ---------- */
export async function listBlogsForAdmin() {
  const db = await getDb();
  const docs = await db.collection("blogs").find({}).toArray();
  const byId = new Map(docs.map((d) => [d._id, d]));
  const posts = mergeBlogs(docs.map((d) => ({ slug: d._id, data: d.data, deleted: d.deleted }))).map((b) => {
    const doc = byId.get(b.slug);
    return {
      slug: b.slug,
      title: b.title,
      category: b.category || "",
      image: b.image || "",
      publishDate: b.publishDate || "",
      date: b.date || "",
      published: b.published !== false,
      source: !doc ? "default" : isDefaultBlog(b.slug) ? "edited" : "new",
      updatedAt: doc?.updatedAt || null,
    };
  });
  const deleted = docs.filter((d) => d.deleted && isDefaultBlog(d._id)).map((d) => ({ slug: d._id, title: DEFAULT_BLOGS[d._id].title }));
  return { posts, deleted };
}

export async function getBlogForAdmin(slug) {
  const db = await getDb();
  const doc = await db.collection("blogs").findOne({ _id: slug });
  if (doc?.deleted) return null;
  if (doc) return { slug, data: doc.data, source: isDefaultBlog(slug) ? "edited" : "new" };
  if (!isDefaultBlog(slug)) return null;
  return { slug, data: clone(DEFAULT_BLOGS[slug]), source: "default" };
}

export async function blogExists(slug) {
  const db = await getDb();
  return isDefaultBlog(slug) || Boolean(await db.collection("blogs").findOne({ _id: slug }));
}

export async function saveBlog(slug, data, user) {
  const db = await getDb();
  const prev = await db.collection("blogs").findOne({ _id: slug });
  if (prev && !prev.deleted) {
    await db.collection("history").insertOne({ type: "blog", key: slug, data: prev.data, savedAt: new Date() });
  }
  await db.collection("blogs").updateOne(
    { _id: slug },
    { $set: { data: { ...data, slug }, deleted: false, updatedAt: new Date(), updatedBy: user } },
    { upsert: true },
  );
  refreshSite();
}

export async function deleteBlog(slug, user) {
  const db = await getDb();
  if (isDefaultBlog(slug)) {
    await db.collection("blogs").updateOne({ _id: slug }, { $set: { deleted: true, updatedAt: new Date(), updatedBy: user } }, { upsert: true });
  } else {
    await db.collection("blogs").deleteOne({ _id: slug });
  }
  refreshSite();
}

/* Undo admin changes to a built-in post (also brings back a deleted one) */
export async function resetBlog(slug) {
  const db = await getDb();
  await db.collection("blogs").deleteOne({ _id: slug });
  refreshSite();
}

/* ================= CACHE ================= */
export function refreshSite() {
  revalidateTag(TAG, { expire: 0 });
  revalidatePath("/", "layout");
}
