/*
 * Checks what the admin panel sends before it is saved, so a bad save can't break the website.
 * Each validator returns { data } (cleaned) or { error: "message" }.
 */

const MAX_BYTES = 2_000_000;
const COLUMN_COLORS = ["purple", "blue", "pink", "aqua", "amber", "green"];

export class ValidationError extends Error {}
const fail = (msg) => {
  throw new ValidationError(msg);
};

const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const str = (v, field, { required = false, max = 5000 } = {}) => {
  if (v === undefined || v === null) v = "";
  if (typeof v !== "string") fail(`${field} must be text`);
  v = v.trim();
  if (required && !v) fail(`${field} is required`);
  if (v.length > max) fail(`${field} is too long (max ${max} characters)`);
  return v;
};
const strList = (v, field) => {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v)) fail(`${field} must be a list`);
  return v.map((s, i) => str(s, `${field} #${i + 1}`)).filter(Boolean);
};

/* Blocks "javascript:" / "data:text/html" style links anywhere in the data */
function assertSafeStrings(value, path = "data") {
  if (typeof value === "string") {
    const s = value.trim().toLowerCase().replace(/\s+/g, "");
    if (s.startsWith("javascript:") || s.startsWith("vbscript:") || s.startsWith("data:text/html")) {
      fail(`Unsafe link in ${path}`);
    }
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => assertSafeStrings(v, `${path}[${i}]`));
  } else if (isObj(value)) {
    for (const [k, v] of Object.entries(value)) assertSafeStrings(v, `${path}.${k}`);
  }
}

function base(data) {
  if (JSON.stringify(data ?? null).length > MAX_BYTES) fail("Data is too large");
  assertSafeStrings(data);
}

/* ================= SECTIONS ================= */
function jobs(d) {
  if (!isObj(d)) fail("Invalid data");
  const categories = strList(d.categories, "Categories");
  if (!Array.isArray(d.jobs)) fail("Jobs must be a list");
  const list = d.jobs.map((j, i) => {
    if (!isObj(j)) fail(`Job #${i + 1} is invalid`);
    const n = `Job #${i + 1}`;
    const openings = Number(j.openings);
    return {
      title: str(j.title, `${n} title`, { required: true, max: 200 }),
      cat: str(j.cat, `${n} category`, { required: true, max: 80 }),
      openings: Number.isFinite(openings) && openings >= 0 ? Math.round(openings) : 1,
      type: str(j.type, `${n} job type`, { max: 120 }),
      location: str(j.location, `${n} location`, { max: 160 }),
      exp: str(j.exp, `${n} experience`, { max: 120 }),
      desc: str(j.desc, `${n} description`, { max: 4000 }),
      skills: strList(j.skills, `${n} skills`),
      ...(j.active === false ? { active: false } : {}),
    };
  });
  return { categories, jobs: list };
}

function gallery(d) {
  if (!isObj(d)) fail("Invalid data");
  const categories = strList(d.categories, "Categories");
  if (!Array.isArray(d.items)) fail("Items must be a list");
  const seen = new Set();
  const items = d.items.map((it, i) => {
    if (!isObj(it)) fail(`Item #${i + 1} is invalid`);
    const n = `Item #${i + 1}`;
    let id = Number(it.id);
    if (!Number.isFinite(id) || seen.has(id)) id = Date.now() + i;
    seen.add(id);
    const type = it.type === "video" ? "video" : "image";
    const out = { id, cat: str(it.cat, `${n} category`, { required: true, max: 80 }) };
    if (type === "video") {
      out.type = "video";
      out.src = str(it.src, `${n} video`, { required: true, max: 1000 });
      const poster = str(it.img, `${n} poster`, { max: 1000 });
      if (poster) out.img = poster;
    } else {
      out.img = str(it.img, `${n} image`, { required: true, max: 1000 });
    }
    return out;
  });
  const stack = strList(d.stack, "Banner photos").slice(0, 3);
  return { categories, items, stack };
}

function contact(d) {
  if (!isObj(d)) fail("Invalid data");
  const out = {};
  for (const k of ["phone", "phone2", "landline", "email", "whatsapp", "hours", "address", "city", "pincode", "mapLink", "mapEmbed"]) {
    out[k] = str(d[k], k, { max: 2000 });
  }
  if (!out.phone) fail("Primary phone is required");
  if (!out.email) fail("Email is required");
  if (out.mapEmbed && !/^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/i.test(out.mapEmbed)) {
    fail("Map embed link must be a Google Maps embed link (https://www.google.com/maps/embed?...)");
  }
  if (!Array.isArray(d.socials)) fail("Social links must be a list");
  out.socials = d.socials
    .map((s, i) => ({ name: str(s?.name, `Social #${i + 1} name`, { max: 40 }), href: str(s?.href, `Social #${i + 1} link`, { max: 500 }) }))
    .filter((s) => s.name && s.href);
  return out;
}

function packages(d) {
  if (!isObj(d)) fail("Invalid data");
  if (!Array.isArray(d.sets) || d.sets.length === 0) fail("At least one package family is required");
  const ids = new Set();
  const sets = d.sets.map((s, si) => {
    const n = `Package family #${si + 1}`;
    if (!isObj(s)) fail(`${n} is invalid`);
    const id = str(s.id, `${n} id`, { required: true, max: 60 });
    if (ids.has(id)) fail(`${n}: id "${id}" is used twice`);
    ids.add(id);
    if (!Array.isArray(s.plans) || s.plans.length === 0) fail(`${n} needs at least one plan`);
    const planIds = new Set();
    const plans = s.plans.map((p, pi) => {
      const pn = `${n}, plan #${pi + 1}`;
      if (!isObj(p)) fail(`${pn} is invalid`);
      const pid = str(p.id, `${pn} id`, { required: true, max: 60 });
      if (planIds.has(pid)) fail(`${pn}: id "${pid}" is used twice`);
      planIds.add(pid);
      // null = custom quote (no fixed price)
      const annual = p.annual === null || p.annual === undefined || p.annual === "" ? null : Number(p.annual);
      if (annual !== null && (!Number.isFinite(annual) || annual < 0)) fail(`${pn}: annual price must be a number`);
      const out = { ...p, id: pid, name: str(p.name, `${pn} name`, { required: true, max: 120 }), annual, highlights: strList(p.highlights, `${pn} highlights`) };
      // table-only column (not a plan card) + optional column highlight colour
      out.tableOnly = Boolean(p.tableOnly);
      if (!out.tableOnly) delete out.tableOnly;
      if (!COLUMN_COLORS.includes(p.highlight)) delete out.highlight;
      return out;
    });
    if (!Array.isArray(s.sections)) fail(`${n}: sections must be a list`);
    const sections = s.sections.map((sec, xi) => {
      const sn = `${n}, section #${xi + 1}`;
      if (!isObj(sec) || !Array.isArray(sec.rows)) fail(`${sn} is invalid`);
      return {
        title: str(sec.title, `${sn} title`, { required: true, max: 160 }),
        rows: sec.rows.map((r, ri) => {
          if (!Array.isArray(r) || !Array.isArray(r[1])) fail(`${sn}, row #${ri + 1} is invalid`);
          const values = plans.map((_, vi) => {
            const v = r[1][vi];
            return v === true || v === null || v === undefined ? (v ?? null) : String(v);
          });
          const row = [str(r[0], `${sn}, row #${ri + 1} label`, { required: true, max: 300 }), values];
          if (r[2]) row.push(true);
          return row;
        }),
      };
    });
    return {
      ...s,
      id,
      tab: str(s.tab, `${n} tab name`, { required: true, max: 60 }),
      title: str(s.title, `${n} title`, { required: true, max: 160 }),
      instalments: Boolean(s.instalments),
      oneTime: Boolean(s.oneTime),
      monthly: Boolean(s.monthly) && !s.oneTime && !s.instalments,
      featured: planIds.has(s.featured) ? s.featured : null,
      plans,
      sections,
      notes: strList(s.notes, `${n} notes`),
    };
  });
  const faqs = (Array.isArray(d.faqs) ? d.faqs : []).map((f, i) => ({
    q: str(f?.q, `FAQ #${i + 1} question`, { required: true, max: 400 }),
    a: str(f?.a, `FAQ #${i + 1} answer`, { required: true, max: 4000 }),
  }));
  return { sets, faqs };
}

/* Home page numbers: About stats (free list) + 4 fixed Scorecard counters */
const num = (v, field) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) fail(`${field} must be a number (0 or more)`);
  return Math.round(n);
};
function home(d) {
  if (!isObj(d)) fail("Invalid data");
  if (!Array.isArray(d.aboutStats)) fail("About stats must be a list");
  if (d.aboutStats.length > 8) fail("About stats: up to 8 allowed");
  const aboutStats = d.aboutStats.map((s, i) => ({
    value: str(s?.value, `Stat #${i + 1} number`, { required: true, max: 20 }),
    label: str(s?.label, `Stat #${i + 1} label`, { required: true, max: 60 }),
  }));
  const sc = isObj(d.scorecard) ? d.scorecard : {};
  const card = (k, name, extra = []) => {
    const c = isObj(sc[k]) ? sc[k] : {};
    const out = { value: num(c.value, `${name} number`), label: str(c.label, `${name} label`, { required: true, max: 60 }) };
    for (const e of extra) out[e] = str(c[e], `${name} ${e}`, { max: 200 });
    return out;
  };
  return {
    aboutStats,
    scorecard: {
      leads: card("leads", "Big card", ["desc"]),
      years: card("years", "Years card"),
      campaigns: card("campaigns", "Campaigns card"),
      live: card("live", "Live card", ["badge"]),
    },
  };
}

/* Client logos (home page "Our Portfolio" marquee) */
function clients(d) {
  if (!isObj(d) || !Array.isArray(d.clients)) fail("Clients must be a list");
  return {
    clients: d.clients.map((c, i) => ({
      name: str(c?.name, `Client #${i + 1} name`, { required: true, max: 120 }),
      img: str(c?.img, `Client #${i + 1} logo`, { required: true, max: 500 }),
    })),
  };
}

const SECTION_VALIDATORS = { jobs, gallery, contact, packages, home, clients };

export function validateSection(key, data) {
  base(data);
  return SECTION_VALIDATORS[key](data);
}

/* ================= BLOG POSTS ================= */
export function validateBlog(d) {
  base(d);
  if (!isObj(d)) fail("Invalid post");
  const publishDate = str(d.publishDate, "Publish date", { max: 10 });
  if (publishDate && !/^\d{4}-\d{2}-\d{2}$/.test(publishDate)) fail("Publish date must look like 2026-12-19");
  const seo = isObj(d.seo) ? d.seo : {};
  return {
    title: str(d.title, "Title", { required: true, max: 200 }),
    excerpt: str(d.excerpt, "Short summary", { max: 600 }),
    category: str(d.category, "Category", { max: 60 }),
    author: str(d.author, "Author", { max: 100 }),
    publishDate,
    date: str(d.date, "Date text", { max: 60 }),
    image: str(d.image, "Cover image", { max: 500 }),
    imageAlt: str(d.imageAlt, "Cover image description", { max: 200 }),
    content: str(d.content, "Content", { required: true, max: 200000 }),
    published: d.published !== false,
    seo: {
      title: str(seo.title, "SEO title", { max: 200 }),
      description: str(seo.description, "SEO description", { max: 400 }),
      keywords: strList(seo.keywords, "SEO keywords").slice(0, 30),
      ogImage: str(seo.ogImage, "Social share image", { max: 500 }),
    },
  };
}

/* ================= PAGES ================= */
export function validatePage(data) {
  base(data);
  if (!isObj(data)) fail("Invalid page data");
  str(data.eyebrow, "Page name (eyebrow)", { required: true, max: 200 });
  str(data.title, "Title", { required: true, max: 300 });
  if (data.seo !== undefined && !isObj(data.seo)) fail("SEO must be an object");
  if (data.heroChips !== undefined) {
    if (!Array.isArray(data.heroChips) || data.heroChips.length > 3) fail("Banner labels: up to 3 allowed");
    data.heroChips.forEach((c, i) => {
      if (!isObj(c)) fail(`Banner label ${i + 1} is invalid`);
      str(c.text, `Banner label ${i + 1} text`, { max: 60 });
      str(c.icon, `Banner label ${i + 1} icon`, { max: 40 });
    });
  }
  return data;
}
