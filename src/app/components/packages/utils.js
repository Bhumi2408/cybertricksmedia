import { smoothScrollTo } from "@/app/components/layout/scroll";

/* Smooth-scroll to a section, leaving room for the fixed header. */
export function scrollToId(id, offset = 110) {
  const el = typeof document !== "undefined" && document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  smoothScrollTo(top);
}
