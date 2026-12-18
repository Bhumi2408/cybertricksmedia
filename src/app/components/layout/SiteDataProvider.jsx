"use client";

import { createContext, useContext, useMemo } from "react";
import { faFacebookF, faInstagram, faLinkedinIn, faXTwitter, faYoutube, faPinterestP, faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { faGlobe } from "@fortawesome/free-solid-svg-icons";
import { Layers } from "lucide-react";
import { NAV } from "@/app/data/navigation";
import { DEFAULT_CONTACT, withLinks } from "@/app/data/contact";

const SiteDataContext = createContext({ contact: withLinks(DEFAULT_CONTACT), serviceMenu: null });

const SOCIAL_ICONS = {
  facebook: faFacebookF,
  instagram: faInstagram,
  linkedin: faLinkedinIn,
  youtube: faYoutube,
  twitter: faXTwitter,
  x: faXTwitter,
  pinterest: faPinterestP,
  whatsapp: faWhatsapp,
};

/* Social links with their Font Awesome icon (matched by name) */
export function socialsWithIcons(socials = []) {
  return socials.map((s) => ({ ...s, icon: SOCIAL_ICONS[String(s.name).toLowerCase().replace(/[^a-z]/g, "")] || faGlobe }));
}

export function SiteDataProvider({ contact, serviceMenu, children }) {
  return <SiteDataContext.Provider value={{ contact, serviceMenu }}>{children}</SiteDataContext.Provider>;
}

/* Header menu — the Services mega menu includes pages added in the admin panel */
export function useNav() {
  const { serviceMenu } = useContext(SiteDataContext);
  return useMemo(() => {
    if (!serviceMenu) return NAV;
    return NAV.map((item) => {
      if (item.type !== "mega") return item;
      const icons = new Map(item.columns.map((c) => [c.href, c.icon]));
      return { ...item, columns: serviceMenu.map((c) => ({ ...c, icon: icons.get(c.href) || Layers })) };
    });
  }, [serviceMenu]);
}

/* Contact details from the admin panel (with tel:/mailto:/wa.me links + socials with icons) */
export function useContact() {
  const { contact } = useContext(SiteDataContext);
  return { ...contact, socialLinks: socialsWithIcons(contact.socials) };
}
