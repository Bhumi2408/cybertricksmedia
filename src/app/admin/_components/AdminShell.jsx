"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, Briefcase, Building2, ExternalLink, Images, Inbox, LayoutDashboard, Layers, LogOut, Menu, Newspaper, Package, Phone, X } from "lucide-react";
import { api } from "./ui";

export const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/leads", label: "Lead Inbox", Icon: Inbox },
  { href: "/admin/home", label: "Home Stats", Icon: BarChart3 },
  { href: "/admin/clients", label: "Our Clients", Icon: Building2 },
  { href: "/admin/blogs", label: "Blog", Icon: Newspaper },
  { href: "/admin/jobs", label: "Careers / Jobs", Icon: Briefcase },
  { href: "/admin/gallery", label: "Gallery", Icon: Images },
  { href: "/admin/contact", label: "Contact Details", Icon: Phone },
  { href: "/admin/services", label: "Service Pages", Icon: Layers },
  { href: "/admin/packages", label: "Packages", Icon: Package },
];

export default function AdminShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  // number of new leads on the "Lead Inbox" menu item
  useEffect(() => {
    let alive = true;
    const check = () =>
      api("/api/admin/leads?count=1")
        .then((r) => alive && setUnread(r.unread || 0))
        .catch(() => {});
    check();
    const t = setInterval(check, 60000);
    window.addEventListener("ctm-leads-changed", check);
    return () => {
      alive = false;
      clearInterval(t);
      window.removeEventListener("ctm-leads-changed", check);
    };
  }, []);

  const logout = async () => {
    try {
      await api("/api/admin/logout", { method: "POST" });
    } catch {}
    router.replace("/admin/login");
    router.refresh();
  };

  const isActive = (href) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav className="space-y-1">
      {ADMIN_NAV.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={() => setOpen(false)}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-semibold transition ${
            isActive(href) ? "bg-white/12 text-white" : "text-white/60 hover:bg-white/[0.06] hover:text-white"
          }`}
        >
          <Icon className="size-4.5" />
          <span className="flex-1">{label}</span>
          {href === "/admin/leads" && unread > 0 && (
            <span className="rounded-full bg-green-500 px-2 py-0.5 text-[11px] font-bold text-white">{unread > 99 ? "99+" : unread}</span>
          )}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-gradient-to-b from-[#14193d] to-[#241b52] p-4 lg:flex">
        <Brand />
        <div className="mt-6 flex-1">{nav}</div>
        <Footer user={user} onLogout={logout} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-gradient-to-b from-[#14193d] to-[#241b52] p-4">
            <div className="flex items-center justify-between">
              <Brand />
              <button type="button" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-lg text-white/70" aria-label="Close menu">
                <X className="size-5" />
              </button>
            </div>
            <div className="mt-6 flex-1">{nav}</div>
            <Footer user={user} onLogout={logout} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur sm:px-8">
          <button type="button" onClick={() => setOpen(true)} className="grid size-9 place-items-center rounded-lg text-ink-soft lg:hidden" aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <p className="hidden text-[13px] text-ink-mute lg:block">Changes go live on the website as soon as you save.</p>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold text-brand-700 hover:bg-brand-50"
          >
            View website <ExternalLink className="size-3.5" />
          </a>
        </header>
        <main className="flex-1 px-4 pt-6 sm:px-8 sm:pt-8">{children}</main>
      </div>
    </div>
  );
}

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-2.5 px-2">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-aqua-400 via-plum-500 to-accent-500 text-[15px] font-extrabold text-white">
        C
      </span>
      <span className="leading-tight">
        <span className="block text-[14px] font-extrabold text-white">Cybertricks Media</span>
        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">Admin Panel</span>
      </span>
    </Link>
  );
}

function Footer({ user, onLogout }) {
  return (
    <div className="border-t border-white/10 pt-4">
      <p className="px-3 text-[12px] text-white/45">
        Logged in as <span className="font-semibold text-white/75">{user}</span>
      </p>
      <button
        type="button"
        onClick={onLogout}
        className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-semibold text-white/60 transition hover:bg-white/[0.06] hover:text-white"
      >
        <LogOut className="size-4.5" /> Log out
      </button>
    </div>
  );
}
