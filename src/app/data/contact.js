/* Default contact details — the admin panel (/admin/contact) overrides these once saved */

export const DEFAULT_CONTACT = {
  phone: "+91 82874 77783",
  phone2: "+91 92666 12221",
  landline: "011-461-20491",
  email: "info@cybertricksmedia.com",
  whatsapp: "919266612221",
  hours: "Mon–Sat, 10 AM – 7 PM",
  address: "201/7, 2nd Floor, Dimension Tower, Vardhaman Market, West Enclave, Pitampura",
  city: "Delhi",
  pincode: "110034",
  mapLink: "https://maps.google.com/?q=Cybertricks+Media+Pvt+Ltd+Pitampura",
  mapEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3499.8618468348786!2d77.1470095!3d28.693779000000003!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390d0304b69c0ab1%3A0x458b36d9719370af!2sCybertricks%20Media%20Pvt%20Ltd!5e0!3m2!1sen!2sin!4v1735219022178!5m2!1sen!2sin",
  socials: [
    { name: "Facebook", href: "https://www.facebook.com/CyberTricksMedia/" },
    { name: "Instagram", href: "https://www.instagram.com/cybertricksmedia" },
    { name: "LinkedIn", href: "https://www.linkedin.com/company/cybertricksmediapvtltd/" },
    { name: "YouTube", href: "https://www.youtube.com/@Cybertricksmedia" },
  ],
};

const digits = (s = "") => String(s).replace(/[^\d+]/g, "");

/* Adds ready-to-use links (tel:, mailto:, wa.me) to a contact object */
export function withLinks(c = DEFAULT_CONTACT) {
  const wa = String(c.whatsapp || "").replace(/\D/g, "");
  return {
    ...c,
    phoneHref: c.phone ? `tel:${digits(c.phone)}` : "",
    phone2Href: c.phone2 ? `tel:${digits(c.phone2)}` : "",
    landlineHref: c.landline ? `tel:${digits(c.landline)}` : "",
    emailHref: c.email ? `mailto:${c.email}` : "",
    whatsappHref: wa ? `https://wa.me/${wa}` : "",
    fullAddress: [c.address, c.city && c.pincode ? `${c.city} – ${c.pincode}` : c.city || c.pincode]
      .filter(Boolean)
      .join(", "),
  };
}
