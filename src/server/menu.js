/*
 * Builds the header "Services" mega menu from the curated menu in navigation.js
 * plus whatever was added / deleted in the admin panel:
 *  - new category pages      → new menu column
 *  - new service pages       → added under the column of their parent category
 *                              (no matching parent → "More Services" column)
 *  - deleted pages           → removed from the menu
 * Icons are left out here (not serialisable) — the Header adds them back.
 */
import { NAV } from "@/app/data/navigation";
import { SERVICE_PAGES } from "@/app/data/servicePages";
import { CATEGORIES } from "@/app/data/serviceCategories";
import { getPages } from "./cms";

const slugOf = (href = "") => String(href).replace(/^\//, "").split(/[?#]/)[0];
const name = (d, slug) => d?.eyebrow || d?.title || slug;

export async function getServiceMenu() {
  const { categories, services } = await getPages();
  const mega = NAV.find((n) => n.type === "mega");
  if (!mega) return [];

  // a built-in page that is no longer in the merged list was deleted in the admin
  const deleted = (href) => {
    const s = slugOf(href);
    const builtIn = Object.hasOwn(CATEGORIES, s) || Object.hasOwn(SERVICE_PAGES, s);
    return builtIn && !categories[s] && !services[s];
  };

  const columns = mega.columns
    .filter((c) => !deleted(c.href))
    .map((c) => ({ title: c.title, href: c.href, links: c.links.filter((l) => !deleted(l.href)).map((l) => ({ ...l })) }));

  const linked = new Set(columns.flatMap((c) => [slugOf(c.href), ...c.links.map((l) => slugOf(l.href))]));

  for (const [slug, data] of Object.entries(categories)) {
    if (linked.has(slug)) continue;
    columns.push({ title: name(data, slug), href: `/${slug}`, links: [] });
    linked.add(slug);
  }

  let more = null;
  for (const [slug, data] of Object.entries(services)) {
    if (linked.has(slug)) continue;
    const parent = slugOf(data.parent?.href);
    let col = columns.find((c) => slugOf(c.href) === parent);
    if (!col) {
      if (!more) {
        more = { title: "More Services", href: "/services", links: [] };
        columns.push(more);
      }
      col = more;
    }
    col.links.push({ label: name(data, slug), href: `/${slug}` });
    linked.add(slug);
  }

  return columns;
}

/* Sub-service cards for a category page: built-in list + new services whose parent is this category */
export function categorySubs(category, slug, services) {
  const subs = (category.subs || [])
    .filter((s) => {
      const target = slugOf(s.href);
      const builtIn = Object.hasOwn(SERVICE_PAGES, target);
      return !builtIn || services[target]; // drop links to deleted service pages
    })
    .map((s) => ({ ...s, tags: Array.isArray(s.tags) ? s.tags : [] }));
  const listed = new Set(subs.map((s) => slugOf(s.href)));
  for (const [s, data] of Object.entries(services)) {
    if (listed.has(s) || slugOf(data.parent?.href) !== slug) continue;
    const intro = String(data.intro || "");
    subs.push({
      name: name(data, s),
      fa: data.fa || "",
      href: `/${s}`,
      desc: intro.length > 180 ? intro.slice(0, 177).trimEnd() + "…" : intro,
      tags: (data.groups || []).map((g) => g.title).filter(Boolean).slice(0, 4),
    });
  }
  return subs;
}
