"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";
import Footer from "./Footer";
import SmoothScroll from "./SmoothScroll";
import CustomCursor from "./CustomCursor";
import BackgroundMusic from "./BackgroundMusic";
import ChatBot from "./ChatBot";

/* Website frame (header, footer, music, chatbot…) — the admin panel gets none of it */
export default function SiteChrome({ children }) {
  const pathname = usePathname() || "";
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return children;

  return (
    <SmoothScroll>
      <Header />
      {/* Header fixed hai, isliye ye spacer content ko header ke exact niche se start karata hai.
          Height = top utility bar (40px) + main bar unscrolled (mobile 72px / lg 88px) = 112px / 128px */}
      <div aria-hidden="true" className="h-[112px] lg:h-[128px]" />
      <main>{children}</main>
      <Footer />
      <CustomCursor />
      <BackgroundMusic />
      <ChatBot />
    </SmoothScroll>
  );
}
