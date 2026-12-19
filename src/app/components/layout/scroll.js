/* ================================================================
   Page-scroll helpers shared by the whole site.

   The site uses Lenis smooth scrolling (see SmoothScroll.jsx). Two rules
   keep it from getting "stuck":
   1. Popups must lock / unlock scroll through lockScroll() — it counts
      open popups, so closing one popup never leaves the page locked or
      unlocks it while another popup is still open, and it pauses Lenis.
   2. Programmatic scrolling must go through smoothScrollTo() — a native
      window.scrollTo({behavior:"smooth"}) fights with Lenis.
================================================================ */

let locks = 0;

const lenis = () => (typeof window !== "undefined" ? window.__lenis : null);

/** Lock page scroll (for popups / drawers). Returns an unlock function — safe to call more than once. */
export function lockScroll() {
  if (typeof document === "undefined") return () => {};
  locks += 1;
  if (locks === 1) {
    document.body.style.overflow = "hidden";
    lenis()?.stop();
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks = Math.max(0, locks - 1);
    if (locks === 0) {
      document.body.style.overflow = "";
      lenis()?.start();
    }
  };
}

/** Smooth-scroll the page to a Y position (works with or without Lenis). */
export function smoothScrollTo(top) {
  const l = lenis();
  if (l) l.scrollTo(Math.max(0, top));
  else window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}
