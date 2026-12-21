/*
 * Renders a blog post written in simple Markdown-style text.
 * Used by the blog post page AND the admin editor preview, so both look the same.
 *
 *   ## Heading          ### Smaller heading
 *   **bold**   *italic*   [link text](/contact-us)
 *   - bullet list        1. numbered list
 *   > quote              ![image description](/uploads/photo.webp)
 *   (blank line = new paragraph)
 */
import Link from "next/link";

const SAFE_URL = /^(https?:\/\/|\/|#|mailto:|tel:)/i;

function parseInline(text, keyPrefix) {
  const parts = [];
  const regex = /(\*\*(.+?)\*\*)|(\[(.+?)\]\((.+?)\))|(\*([^*\s][^*]*?)\*)/g;
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    if (match[1]) {
      parts.push(
        <strong key={`${keyPrefix}-b-${idx}`} className="font-bold text-ink">
          {match[2]}
        </strong>,
      );
    } else if (match[3]) {
      const href = match[5].trim();
      if (!SAFE_URL.test(href)) parts.push(match[4]);
      else if (/^https?:\/\//i.test(href))
        parts.push(
          <a key={`${keyPrefix}-l-${idx}`} href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-600 underline decoration-brand-300 underline-offset-2 hover:text-accent-600">
            {match[4]}
          </a>,
        );
      else
        parts.push(
          <Link key={`${keyPrefix}-l-${idx}`} href={href} className="font-semibold text-brand-600 underline decoration-brand-300 underline-offset-2 hover:text-accent-600">
            {match[4]}
          </Link>,
        );
    } else if (match[6]) {
      parts.push(<em key={`${keyPrefix}-i-${idx}`}>{match[7]}</em>);
    }
    idx++;
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

export default function BlogContent({ content = "" }) {
  const blocks = String(content).replace(/\r\n/g, "\n").trim().split(/\n\s*\n/);

  return blocks.map((block, i) => {
    const trimmed = block.trim();
    if (!trimmed) return null;
    const lines = trimmed.split("\n");

    const imgMatch = trimmed.match(/^!\[(.*?)\]\((.+?)\)$/);
    if (imgMatch && SAFE_URL.test(imgMatch[2].trim())) {
      return (
        <figure key={i} className="my-8 overflow-hidden rounded-[22px] shadow-[0_25px_55px_-20px_rgba(43,57,144,0.3)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imgMatch[2].trim()} alt={imgMatch[1]} loading="lazy" className="h-auto w-full object-cover" />
        </figure>
      );
    }

    if (trimmed.startsWith("### ")) {
      return (
        <h3 key={i} className="mb-3 mt-8 text-[20px] font-extrabold leading-tight text-ink sm:text-[22px]">
          {parseInline(trimmed.replace(/^### /, ""), i)}
        </h3>
      );
    }

    if (trimmed.startsWith("## ")) {
      return (
        <h2 key={i} className="mb-4 mt-10 text-[24px] font-extrabold leading-tight tracking-tight text-ink sm:text-[28px]">
          {parseInline(trimmed.replace(/^## /, ""), i)}
        </h2>
      );
    }

    if (lines.every((l) => l.trim().startsWith("- "))) {
      return (
        <ul key={i} className="my-5 space-y-2.5 pl-1">
          {lines.map((l, j) => (
            <li key={j} className="flex items-start gap-3 text-[15.5px] leading-relaxed text-ink-soft">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent-500" />
              <span>{parseInline(l.trim().replace(/^- /, ""), `${i}-${j}`)}</span>
            </li>
          ))}
        </ul>
      );
    }

    if (lines.every((l) => /^\d+[.)]\s/.test(l.trim()))) {
      return (
        <ol key={i} className="my-5 space-y-2.5 pl-1">
          {lines.map((l, j) => (
            <li key={j} className="flex items-start gap-3 text-[15.5px] leading-relaxed text-ink-soft">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-[12px] font-bold text-brand-700">{j + 1}</span>
              <span>{parseInline(l.trim().replace(/^\d+[.)]\s/, ""), `${i}-${j}`)}</span>
            </li>
          ))}
        </ol>
      );
    }

    if (lines.every((l) => l.trim().startsWith(">"))) {
      return (
        <blockquote key={i} className="my-6 rounded-r-2xl border-l-4 border-plum-400 bg-plum-50/60 px-5 py-4 text-[16px] italic leading-relaxed text-ink">
          {parseInline(lines.map((l) => l.trim().replace(/^>\s?/, "")).join(" "), i)}
        </blockquote>
      );
    }

    return (
      <p key={i} className="mb-5 text-[15.5px] leading-relaxed text-ink-soft">
        {lines.map((l, j) => (
          <span key={j}>
            {j > 0 && <br />}
            {parseInline(l, `${i}-${j}`)}
          </span>
        ))}
      </p>
    );
  });
}

/* "2026-09-01" → "1 September 2026" (falls back to the free-text date) */
export function blogDate(b) {
  if (b?.date) return b.date;
  if (!b?.publishDate) return "";
  const d = new Date(`${b.publishDate}T00:00:00`);
  return Number.isNaN(d.getTime()) ? b.publishDate : d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}
