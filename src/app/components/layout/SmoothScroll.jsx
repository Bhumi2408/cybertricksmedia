"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

export default function SmoothScroll({ children }) {
  const pathname = usePathname();

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true, autoRaf: true, stopInertiaOnNavigate: true });
    window.__lenis = lenis;

    // Page height changes after images / fonts / lazy sections load → re-measure,
    // otherwise Lenis stops at the old (shorter) height and the page feels stuck.
    const resize = () => lenis.resize();
    window.addEventListener("load", resize);
    document.fonts?.ready.then(resize).catch(() => {});
    const timer = setInterval(() => {
      if (Math.abs(document.documentElement.scrollHeight - innerHeight - lenis.limit) > 2) lenis.resize();
    }, 1000);

    return () => {
      window.removeEventListener("load", resize);
      clearInterval(timer);
      if (window.__lenis === lenis) delete window.__lenis;
      lenis.destroy();
    };
  }, []);

  // After a page change Next.js moves the scroll position itself — sync Lenis to it
  // (otherwise an unfinished smooth scroll from the previous page keeps going).
  useEffect(() => {
    const lenis = window.__lenis;
    if (!lenis) return;
    const id = requestAnimationFrame(() => {
      lenis.resize();
      lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return <>{children}</>;
}
