/* =====================================================================
   OUR PACKAGES — data taken from the "Packages & Fee" sheet.
   - Prices are annual base fees in INR, excluding GST.
   - Instalments are calculated from the annual fee with the payment
     premiums below (same formula as the sheet), so only `annual` is stored.
   - Cell values:  true = "Yes"   null = "—" (not included)   anything else = shown as is
===================================================================== */

export const GST_RATE = 0.18;

export const PAYMENT_OPTIONS = [
  { id: "annual", label: "Annual", short: "/ year", per: "year", count: 1, premium: 0 },
  { id: "half", label: "Half-yearly", short: "/ 6 months", per: "6 months", count: 2, premium: 0.1 },
  { id: "quarterly", label: "Quarterly", short: "/ quarter", per: "quarter", count: 4, premium: 0.15 },
  { id: "monthly", label: "Monthly", short: "/ month", per: "month", count: 12, premium: 0.2 },
];

/* Amount of ONE instalment for a payment option */
export const instalment = (annual, opt) => (annual * (1 + opt.premium)) / opt.count;
/* Total paid in a year for a payment option */
export const yearlyTotal = (annual, opt) => annual * (1 + opt.premium);

/* ₹ formatting — same grouping as the sheet, decimals only when needed */
export const inr = (n) =>
  "₹" +
  Number(n).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2,
    maximumFractionDigits: 2,
  });

/* ===================================================================
   1) SPECIAL 360° AI-ENABLED DIGITAL MARKETING PACKAGES
=================================================================== */
const DIGITAL_360 = {
  id: "digital-360",
  tab: "360° AI Digital Marketing",
  title: "Special 360° AI-Enabled Digital Marketing Packages",
  subtitle: "Annual plans",
  instalments: true,
  legend: "All prices in INR, excluding GST. — = Not included / not specified in scope; * = see notes.",
  featured: "corporate",
  plans: [
    {
      id: "starter",
      name: "Starter",
      annual: 150000,
      summary: "1-page static landing page · 15 SEO keywords",
      highlights: [
        "1 graphic post / week",
        "1 AI-generated or template reel / month",
        "5 stories / month",
        "1 edited YouTube video / month",
        "1-page static landing page",
        "15 SEO keywords (national + local)",
        "1 news article / year",
        "Quarterly performance report",
      ],
      adCap: null,
    },
    {
      id: "initiator",
      name: "Initiator",
      annual: 300000,
      summary: "1-page static landing page · 65 SEO keywords",
      highlights: [
        "3 graphic posts / week",
        "3 AI-generated or template reels / month",
        "10 stories / month",
        "2 edited YouTube videos / month",
        "65 SEO keywords (national + local)",
        "2 news articles / year",
        "120 business leads target / year",
        "1 paid campaign managed / month",
      ],
      adCap: 15000,
    },
    {
      id: "corporate",
      name: "Corporate",
      annual: 600000,
      summary: "5-page informative website · 180 SEO keywords",
      highlights: [
        "6 graphic posts / week",
        "6 AI-generated or template reels / month",
        "20 stories / month",
        "6 edited YouTube videos / month",
        "5-page informative website",
        "180 SEO keywords (national + local)",
        "6 news articles / year",
        "300 business leads target / year",
      ],
      adCap: 30000,
    },
    {
      id: "professional",
      name: "Professional",
      annual: 1200000,
      summary: "6-page informative website · 350 SEO keywords",
      highlights: [
        "9 graphic posts / week",
        "10 AI-generated or template reels / month",
        "40 stories / month",
        "8 edited YouTube videos / month",
        "6-page informative website",
        "350 SEO keywords (national + local)",
        "600 business leads target / year",
        "Bi-weekly performance report",
      ],
      adCap: 50000,
    },
    {
      id: "premium",
      name: "Premium",
      annual: 1800000,
      summary: "8-page informative website · 1000 SEO keywords",
      highlights: [
        "12 graphic posts / week",
        "15 AI-generated or template reels / month",
        "60 stories / month",
        "12 edited YouTube videos / month",
        "8-page informative website",
        "1000 SEO keywords (national + local)",
        "1,200 business leads target / year",
        "Unlimited* paid campaigns managed / month",
      ],
      adCap: 100000,
    },
  ],
  sections: [
    {
      title: "Social Media & AI Content Production",
      rows: [
        ["Graphic posts / week", [1, 3, 6, 9, 12]],
        ["AI-generated OR template-based reels / month", [1, 3, 6, 10, 15]],
        ["Maximum reel duration", ["20 sec", "20 sec", "40 sec", "50 sec", "60 sec"]],
        ["Stories / month", [5, 10, 20, 40, 60]],
        ["Meta reels republished as YouTube Shorts", [true, true, true, true, true]],
        ["Edited YouTube videos / month with thumbnail", [1, 2, 6, 8, 12]],
        ["Maximum edited YouTube video duration", ["40 Sec", "60 Sec", "90 Sec", "2 min", "3 min"]],
        ["YouTube keyword optimisation", [null, null, null, true, true]],
        ["Content creation, posting & organic sharing", [true, true, true, true, true]],
        ["Blogs created & published / year", [1, 3, 6, 9, 12]],
        ["Articles created & published / year", [null, 3, 6, 9, 12]],
      ],
    },
    {
      title: "Website, SEO, AEO, GEO & Local SEO",
      rows: [
        [
          "Website development",
          [
            "1-page static landing page",
            "1-page static landing page",
            "5-page informative website",
            "6-page informative website",
            "8-page informative website",
          ],
        ],
        ["Website technology", ["Static", "Static", "PHP / HTML / Node.js", "PHP / HTML / Node.js", "PHP / HTML / Node.js"]],
        ["National SEO keywords", [5, 15, 30, 50, 100]],
        ["Local SEO keywords", [10, 50, 150, 300, 900]],
        ["Total SEO keywords (national + local)", [15, 65, 180, 350, 1000], true],
        [
          "AEO (Answer Engine Optimisation): submission & optimisation",
          ["Included; count TBD", "Included; count TBD", "4 keywords", "6 keywords", "12 keywords"],
        ],
        [
          "GEO (Generative Engine Optimisation): submission & optimisation",
          ["Included; count TBD", "Included; count TBD", "4 keywords", "6 keywords", "12 keywords"],
        ],
        ["Google Business Profile (GMB) creation", [true, true, true, true, true]],
        ["Google Business Profile activities / month", [1, 2, 3, 5, 8]],
        ["Complete profile optimisation", [true, true, true, true, true]],
        ["Third-party directory submissions / company backlinks", [null, null, null, null, true]],
      ],
    },
    {
      title: "Digital PR & Brand Visibility",
      rows: [
        ["News articles published / 6 months", [null, 1, 3, 4, 6]],
        ["News articles published / year", [1, 2, 6, 8, 12], true],
        ["Publication platform", Array(5).fill("The Times of MSME")],
      ],
    },
    {
      title: "Lead Generation, Reach & Paid Campaigns",
      rows: [
        ["Organic online traffic generation", [true, true, true, true, true]],
        ["Business lead target / year", [null, "120", "300", "600", "1,200"], true],
        ["Minimum annual digital audience / reach target*", [null, "1,000,000", "2,500,000", "5,000,000", "8,000,000"], true],
        ["Paid campaigns managed / month", [null, 1, 2, 4, "Unlimited*"]],
        ["Monthly ad spend budget cap (client pays separately)", [null, "₹15,000", "₹30,000", "₹50,000", "₹100,000"]],
      ],
    },
    {
      title: "Strategy, Engagement & Account Support",
      rows: [
        ["Content calendar", [null, null, true, true, true]],
        ["Community management", [null, null, true, true, true]],
        ["Engagement & replies", [null, null, null, true, true]],
        ["Audience strategy", [null, null, null, "Advanced", "Custom"]],
        ["Chat support hours", [null, "10 AM – 7 PM", "10 AM – 7 PM", "9 AM – 9 PM", "9 AM – 9 PM"]],
        ["Chat support availability", [null, "6 days/week", "6 days/week", "7 days/week", "7 days/week"]],
        ["Performance report", ["Quarterly", "Monthly", "Monthly", "Bi-weekly", "Weekly"]],
        ["Onsite meeting frequency", [null, "Every 45 working days", "Every 45 working days", "Every 30 working days", "Every 30 working days"]],
      ],
    },
    {
      title: "Platform Coverage",
      rows: [
        ["Facebook", [true, true, true, true, true]],
        ["Instagram", [true, true, true, true, true]],
        ["YouTube", [true, true, true, true, true]],
        ["LinkedIn – Meta activity reposting", [null, null, true, true, true]],
        ["Threads", [null, null, true, true, true]],
        ["Google Business Profile", [true, true, true, true, true]],
        ["Other social profile submissions", [null, null, null, null, true]],
        ["Quora", [null, null, true, true, true]],
        ["Pinterest", [null, null, true, true, true]],
        ["Medium", [null, null, null, true, true]],
        ["Reddit", [null, null, null, null, true]],
        ["Vimeo", [null, null, null, null, true]],
      ],
    },
    {
      title: "YouTube Optimisation, Podcast & Operations Support",
      rows: [
        ["YouTube channel optimisation", [null, null, true, true, true]],
        ["YouTube custom title, description & tags", [null, null, true, true, true]],
        ["YouTube analytics", [null, null, null, null, true]],
        ["Video description CTA optimisation", [null, null, null, null, true]],
        ["Podcast shoot & sharing on client's social handles / year", [null, null, null, 1, 2]],
        ["Online video support meeting with operations team", [null, null, "Every 45 days", "Every 30 days", "Every 30 days"]],
        [
          "LinkedIn self-branding for 1 owner (complimentary)",
          [null, null, null, null, "4 posts + 4 articles / month; full package duration"],
        ],
      ],
    },
  ],
  notes: [
    "All fees exclude GST. Annual package fee is the base price; instalments use the payment premiums shown and are subject to approval.",
    "Payment premiums: half-yearly +10% (2 instalments), quarterly +15% (4 instalments), monthly +20% (12 instalments), all cheques paid in advance.",
    "Starter news publication: 1 article per annum; no separate six-monthly publication commitment.",
    "YouTube edited video quantities are treated as monthly; Meta Shorts are republished reels, not additional original productions.",
    "Lead and minimum reach figures are annual performance targets, subject to industry, geography, creative approvals, platform algorithms and campaign budget; not guaranteed outcomes unless contractually agreed.",
    "Paid media budgets are separate and payable by the client. Premium's unlimited campaign management is within the stated monthly ad budget cap and agreed scope.",
    "AEO/GEO keyword counts for Starter and Initiator remain to be confirmed before contracting.",
    "Client supplies product information, brand assets, photographs, approvals and any required raw footage. Additional out-of-scope work is billed separately.",
    "News publication: https://www.thetimesofmsme.com/ | All news articles subject to editorial acceptance.",
    "SEO ranking target: 70–80% of agreed SEO keywords are expected to appear on the 1st or 2nd page of search engine results within 4–5 months, subject to competition, website readiness, search algorithms and timely approvals.",
  ],
};

/* ===================================================================
   2) SOCIAL MEDIA PACKAGES
=================================================================== */
const SOCIAL_MEDIA = {
  id: "social-media",
  tab: "Social Media",
  title: "Social Media Packages",
  subtitle: "Annual plans • Monthly deliverables",
  instalments: true,
  legend: "All prices in INR, excluding GST. — = Not included.",
  featured: "professional",
  plans: [
    {
      id: "starter",
      name: "Starter",
      annual: 90000,
      summary: "8 content activities / month",
      highlights: [
        "4 graphic creatives / month",
        "1 template-based reel / month",
        "1 AI-generated reel / month",
        "1 landscape video / month",
        "Estimated reach: 2-3 Lakh +",
        "Facebook, Instagram & YouTube",
      ],
      adFee: 0.25,
    },
    {
      id: "growth",
      name: "Growth",
      annual: 190000,
      summary: "19 content activities / month",
      highlights: [
        "6 graphic creatives / month",
        "2 template + 1 client-footage reel / month",
        "2 AI-generated reels / month",
        "1 blog + 1 article / month",
        "100 + business leads / year",
        "Adds LinkedIn",
      ],
      adFee: 0.2,
    },
    {
      id: "professional",
      name: "Professional",
      annual: 425000,
      summary: "33 content activities / month",
      highlights: [
        "8 graphic creatives / month",
        "3 template + 2 client-footage reels / month",
        "4 AI-generated reels / month",
        "2 blogs + 2 articles / month",
        "250 + business leads / year",
        "Dedicated account manager",
      ],
      adFee: 0.1,
    },
    {
      id: "premium",
      name: "Premium",
      annual: 725000,
      summary: "52 content activities / month",
      highlights: [
        "12 graphic creatives / month",
        "4 template + 4 client-footage reels / month",
        "6 AI-generated reels / month",
        "4 blogs + 3 articles / month",
        "500 + business leads / year",
        "Adds Threads",
      ],
      adFee: 0.05,
    },
    {
      id: "enterprise",
      name: "Enterprise",
      annual: 1200000,
      summary: "79 content activities / month",
      highlights: [
        "16 graphic creatives / month",
        "6 template + 6 client-footage reels / month",
        "12 AI-generated reels / month",
        "8 blogs + 4 articles / month",
        "1000 + business leads / year",
        "Nil ad management fee",
      ],
      adFee: 0,
    },
  ],
  sections: [
    {
      title: "Monthly Content Production",
      rows: [
        ["Graphic creatives", [4, 6, 8, 12, 16]],
        ["Template-based reels", [1, 2, 3, 4, 6]],
        ["Reels edited from client footage", [null, 1, 2, 4, 6]],
        ["AI-generated reels", [1, 2, 4, 6, 12]],
        ["Landscape videos", [1, 2, 4, 6, 8]],
        ["Blogs", [null, 1, 2, 4, 8]],
        ["Articles", [null, 1, 2, 3, 4]],
        ["Q&A posts", [null, 1, 2, 3, 4]],
        ["Carousel posts", [null, 1, 2, 3, 4]],
        ["Festival reels", [null, 1, 2, 3, 5]],
        ["Festival graphic posts", [1, 1, 2, 4, 6]],
        ["Total quantified content activities", [8, 19, 33, 52, 79], true],
        ["Stories (repurposed posts)", [null, "All", "All", "All", "All"]],
      ],
    },
    {
      title: "Content Strategy & Publishing",
      rows: [
        ["Content calendar & strategy", [null, true, true, true, true]],
        ["Creative captions", [true, true, true, true, true]],
        ["Relevant hashtags", [true, true, true, true, true]],
        ["Content scheduling & publishing", [true, true, true, true, true]],
        ["Post sharing", [null, true, true, true, true]],
      ],
    },
    {
      title: "Lead Generation & Reach",
      rows: [
        ["Business leads (Yearly)", [null, "100 +", "250 +", "500 +", "1000 +"]],
        [
          "Estimated annual digital reach",
          ["2-3 Lakh +", "6-8 Lakh + Approx", "10-12 Lakh + Approx", "12-15 Lakh + Approx", "20 - 25 Lakh + Approx"],
        ],
        ["Ad management fee (% of ad budget)", ["25%", "20%", "10%", "5%", "Nil"]],
      ],
    },
    {
      title: "Reporting & Account Support",
      rows: [
        ["Monthly work report", [null, true, true, true, true]],
        ["Monthly statistics screenshots", [true, true, true, true, true]],
        ["Dedicated account manager", [null, null, true, true, true]],
        ["Monthly online meeting", [null, true, true, true, true]],
        ["Monthly offline meeting", [null, true, true, true, true]],
      ],
    },
    {
      title: "Platform Coverage",
      rows: [
        ["Facebook", [true, true, true, true, true]],
        ["Instagram", [true, true, true, true, true]],
        ["YouTube", [true, true, true, true, true]],
        ["LinkedIn", [null, true, true, true, true]],
        ["Threads", [null, null, null, true, true]],
        ["X", [null, null, null, null, true]],
        ["Pinterest", [null, null, null, null, true]],
      ],
    },
  ],
  notes: [
    "Client to provide all content, product information, brand assets, photographs and raw shoot footage.",
    "Additional work outside the agreed deliverables will be charged separately. Sponsored advertising budgets are extra.",
    "Reels: maximum 45 seconds. Landscape videos: maximum 60 seconds.",
    "Meta reels will be repurposed as YouTube Shorts; the same posts will be shared as stories where included.",
    "Payment premiums apply to the annual base fee: half-yearly 10%, quarterly 15%, monthly 20%.",
    "Reach figures are indicative estimates, not guaranteed outcomes.",
  ],
};

/* ===================================================================
   3) NATIONAL SEO — SEARCH & AI VISIBILITY PACKAGES  (annual plans only)
   The first section is "Pricing & Coverage"; the annual price row is
   added on top of it by the comparison table.
=================================================================== */
const I = true; // "Included"
const SEO_OFFPAGE = [
  "Off Page SEO",
  "On Page SEO",
  "Article Submission",
  "Blog Submission",
  "Profile Creation",
  "Backlinks",
  "PDF Submission",
  "Social Bookmarking",
];
const SEO_TECH_A = ["Title Tag Optimization", "Meta Tag Optimization", "Site Map Creation", "Page Rank Sculpting"];
const SEO_TECH_B = [
  "Google Analytics Setup",
  "PPT Presentation Submission",
  "Robot.Txt Optimization",
  "Image Optimization",
  "Content Optimization",
  "Keyword Density Analysis",
  "Hyperlink Optimization",
];
const LOCAL_SEO_ROWS = [
  "Location-specific keyword research & mapping",
  "Local landing page and location content optimisation",
  "Local business citations and directory submissions",
  "Business name, address and phone consistency (NAP)",
  "Local keyword rank tracking & optimisation",
];
const MAPS_ROWS = [
  "Google Business Profile setup / optimisation",
  "Business categories, services and attributes optimisation",
  "Location, contact details and map pin accuracy",
  "Business photos and profile content optimisation",
  "Review response guidance & Maps visibility tracking",
];
const rowsOf = (labels, values) => labels.map((l) => [l, values]);
const ONLY_LAST = [null, null, null, null, I];
const ALL = [I, I, I, I, I];

const NATIONAL_SEO = {
  id: "national-seo",
  tab: "National SEO",
  title: "National SEO | Search & AI Visibility Packages",
  subtitle: "Annual plans",
  instalments: false,
  legend: "All prices in INR. GST is additional. — = Not included in the stated scope.",
  featured: "business",
  plans: [
    {
      id: "starter",
      name: "National SEO Starter",
      annual: 120000,
      summary: "10 national SEO keywords · 1 target country",
      highlights: [
        "10 national SEO keywords (long-tail)",
        "Google · 1 target country",
        "Off-page & on-page SEO",
        "Article, blog & PDF submissions",
        "Profile creation, backlinks & social bookmarking",
        "Monthly performance report",
      ],
    },
    {
      id: "standard",
      name: "National SEO Standard",
      annual: 275000,
      summary: "25 national SEO keywords · 1 target country",
      highlights: [
        "25 national SEO keywords (long-tail)",
        "Everything in Starter",
        "Title & meta tag optimization",
        "Site map creation",
        "Page rank sculpting",
        "Monthly performance report",
      ],
    },
    {
      id: "business",
      name: "National SEO Business",
      annual: 500000,
      summary: "50 national SEO keywords · 1 target country",
      highlights: [
        "50 national SEO keywords (long-tail)",
        "Everything in Standard",
        "Google Analytics setup",
        "Robot.txt, image & content optimization",
        "Keyword density & hyperlink optimization",
        "PPT presentation submission",
      ],
    },
    {
      id: "premium",
      name: "National SEO Premium",
      annual: 900000,
      summary: "100 national SEO keywords · 1 target country",
      highlights: [
        "100 national SEO keywords (long-tail)",
        "All SEO Business features",
        "Full off-page & on-page SEO",
        "Complete technical optimization",
        "Ranking target: Page 1–2 in 3–5 months",
        "Monthly performance report",
      ],
    },
    {
      id: "aeo-geo-local",
      name: "National SEO AEO GEO & Local",
      annual: 500000,
      summary: "25 national + 100 local keywords · AEO & GEO",
      highlights: [
        "25 national + 100 local SEO keywords",
        "10 AEO + GEO taggings (combined)",
        "AEO – answer engine optimisation",
        "GEO – generative engine optimisation",
        "Local SEO & Google Maps optimisation",
        "All SEO Business features",
      ],
    },
  ],
  sections: [
    {
      title: "Pricing & Coverage",
      rows: [
        ["GST", Array(5).fill("Applicable")],
        ["Search engine", Array(5).fill("Google")],
        ["National SEO keywords", [10, 25, 50, 100, 25]],
        ["AEO + GEO taggings (combined)", [null, null, null, null, 10]],
        ["Local SEO keywords", [null, null, null, null, 100]],
        ["Target countries", [1, 1, 1, 1, 1]],
        ["Keyword type", Array(5).fill("Long-tail only")],
      ],
    },
    { title: "SEO & Off-Page Activities", rows: rowsOf(SEO_OFFPAGE, ALL) },
    {
      title: "Website & Technical Optimization",
      rows: [...rowsOf(SEO_TECH_A, [null, I, I, I, I]), ...rowsOf(SEO_TECH_B, [null, null, I, I, I])],
    },
    {
      title: "AEO – Answer Engine Optimisation",
      rows: rowsOf(
        [
          "Question-based keyword & search intent mapping",
          "FAQ and direct-answer content optimisation",
          "Relevant structured data / FAQ schema implementation",
          "Featured snippet and answer formatting optimisation",
          "Answer visibility monitoring & refinement",
        ],
        ONLY_LAST,
      ),
    },
    {
      title: "GEO – Generative Engine Optimisation",
      rows: rowsOf(
        [
          "AI-search query and topic mapping",
          "Entity and brand information optimisation",
          "Authoritative, citation-ready content structuring",
          "Brand consistency and source credibility enhancement",
          "Generative search visibility monitoring & refinement",
        ],
        ONLY_LAST,
      ),
    },
    { title: "Local SEO", rows: rowsOf(LOCAL_SEO_ROWS, ONLY_LAST) },
    { title: "Google Map Optimisation", rows: rowsOf(MAPS_ROWS, ONLY_LAST) },
    {
      title: "Reporting & Conditions",
      rows: [
        ["Performance report", Array(5).fill("Monthly")],
        ["Ranking period (target)", Array(5).fill("3–5 months")],
        ["Search ranking (target)", Array(5).fill("Page 1–2")],
        ["Website cPanel access", Array(5).fill("Required")],
      ],
    },
  ],
  notes: [
    "Premium inherits all SEO Business features as a proposed scope. Combined package includes all SEO Business features plus the new AEO, GEO, Local SEO and Google Maps services.",
    "10 AEO + GEO taggings are treated as a combined allowance; allocation can be agreed with the client.",
    "Ranking period and page positions are targets, not guaranteed outcomes. AI visibility and Google Maps rankings depend on eligibility, competition and platform algorithms.",
    "“—” = not included in the stated scope. GST is additional.",
  ],
};

/* ===================================================================
   4) LOCAL SEO — PLACE & CITY-WISE PROMOTION (INDIA)  (annual plans only)
=================================================================== */
const LOCAL_SEO = {
  id: "local-seo",
  tab: "Local SEO",
  title: "Local SEO | Place & City-wise Promotion – India",
  subtitle: "Annual plans • AEO & GEO excluded",
  instalments: false,
  legend: "All prices in INR. GST is additional.",
  featured: "25x25",
  plans: [
    { id: "10x10", name: "Local SEO 10 × 10", annual: 99000, kw: 10, places: 10, combos: "100" },
    { id: "10x25", name: "Local SEO 10 × 25", annual: 149000, kw: 10, places: 25, combos: "250" },
    { id: "25x25", name: "Local SEO 25 × 25", annual: 249000, kw: 25, places: 25, combos: "625" },
    { id: "50x50", name: "Local SEO 50 × 50", annual: 499000, kw: 50, places: 50, combos: "2,500" },
    { id: "100x100", name: "Local SEO 100 × 100", annual: 899000, kw: 100, places: 100, combos: "10,000" },
  ].map((p) => ({
    ...p,
    summary: `${p.kw} keywords × ${p.places} places = ${p.combos} combinations`,
    highlights: [
      `${p.kw} keywords per location`,
      `${p.places} target places / cities in India`,
      `${p.combos} keyword × location combinations`,
      "Full off-page, on-page & technical SEO",
      "Local SEO & Google Maps optimisation",
      "Monthly performance report",
    ],
  })),
  sections: [
    {
      title: "Pricing & Coverage",
      rows: [
        ["GST", Array(5).fill("Applicable")],
        ["Search engine", Array(5).fill("Google")],
        ["Target market", Array(5).fill("India")],
        ["Keywords per location", [10, 10, 25, 50, 100]],
        ["Target places / cities", [10, 25, 25, 50, 100]],
        ["Total keyword × location combinations", ["100", "250", "625", "2,500", "10,000"], true],
        ["Keyword type", Array(5).fill("Location-specific long-tail")],
      ],
    },
    { title: "SEO & Off-Page Activities", rows: rowsOf(SEO_OFFPAGE, ALL) },
    { title: "Website & Technical Optimization", rows: rowsOf([...SEO_TECH_A, ...SEO_TECH_B], ALL) },
    { title: "Local SEO", rows: rowsOf(LOCAL_SEO_ROWS, ALL) },
    { title: "Google Map Optimisation", rows: rowsOf(MAPS_ROWS, ALL) },
    {
      title: "Reporting & Conditions",
      rows: [
        ["Performance report", Array(5).fill("Monthly")],
        ["Ranking period (target)", Array(5).fill("3–5 months")],
        ["Search ranking (target)", Array(5).fill("Page 1–2")],
        ["Website cPanel access", Array(5).fill("Required")],
        ["AEO services", Array(5).fill("Not included")],
        ["GEO services", Array(5).fill("Not included")],
      ],
    },
  ],
  notes: [
    "All Local SEO plans include the SEO Business, Local SEO and Google Maps activities, with AEO and GEO excluded.",
    "Target locations are agreed places or cities in India. Keyword combinations are calculated as keywords per location × target locations.",
    "Google Maps / Business Profile services apply only to eligible, genuine business locations; targeting a city does not imply creating a separate profile there.",
    "Ranking period and positions are targets, not guaranteed outcomes. GST is additional.",
  ],
};

/* ===================================================================
   5) WEBSITE DESIGN & DEVELOPMENT  (one-time prices)
   Last column "Customized" is table-only (blank, purple) — same as the other families.
=================================================================== */
const W6 = (v) => [...v, ""]; // 6 packages + blank Customized column
const WEB_INBUILT = [
  "Click-to-call & WhatsApp",
  "SSL setup",
  "Google Maps",
  "Google review button",
  "Catalogue download",
  "UPI QR display",
  "FAQ section",
  "Certifications section",
];
const WEB_ADDONS = [
  "Extra website page",
  "Professional content writing",
  "Advanced enquiry form",
  "Google Business Profile setup",
  "Enquiry management in Google Sheets",
  "Online payment link integration",
  "Language converter",
  "Chatbot",
  "Appointment booking system",
  "CRM integration",
  "WhatsApp automation",
  "AI customer assistant",
];
const WEB_B2B = [
  "Bulk order quotation system",
  "Minimum order quantity system",
  "Dealer registration",
  "Quantity-based pricing",
  "Dealer and distributor locator",
  "Technical specification downloads",
  "Exclusive dealer login and pricing",
  "Dealer management portal",
  "Tally / ERP integration",
];
const STORE = [null, null, null, I, I, I];

const WEBSITE = {
  id: "website",
  tab: "Website Development",
  title: "Website Design & Development Packages",
  subtitle: "One-time · business websites & online stores",
  instalments: false,
  oneTime: true,
  legend: "One-time prices in INR, GST extra. ✓ = included · — = not included · Customized = tailored on request.",
  featured: "custom-static",
  plans: [
    {
      id: "landing-page",
      name: "Landing Page Website",
      annual: 15000,
      summary: "A sharp single-page online presence · 1 page · 10 listings",
      highlights: [
        "Single-page responsive website",
        "Custom UI/UX design",
        "Home, About, Services & Contact sections",
        "Contact form & WhatsApp integration",
        "Google Maps & social media integration",
        "Basic speed optimisation",
        "1 revision round",
        "Not included: SEO",
      ],
    },
    {
      id: "wordpress",
      name: "WordPress Business Website",
      annual: 30000,
      summary: "Self-managed site with full CMS · 5 pages · 25 listings",
      highlights: [
        "WordPress CMS installation & configuration",
        "Up to 5 standard pages",
        "Admin dashboard access",
        "Dynamic content management",
        "Contact forms & WhatsApp integration",
        "Google Maps & social media integration",
        "Security & performance configuration",
        "2 revision rounds",
      ],
    },
    {
      id: "custom-static",
      name: "Custom Coded Static Website",
      annual: 45000,
      summary: "Hand-coded for speed & uniqueness · 5 pages · 25 listings",
      highlights: [
        "Custom frontend development",
        "HTML5, CSS3, JavaScript / React",
        "Up to 5 standard pages",
        "Fully customised UI/UX",
        "Contact forms & WhatsApp integration",
        "Performance optimisation",
        "25 free product listings",
        "2 revision rounds",
      ],
    },
    {
      id: "shopify",
      name: "Shopify Store",
      annual: 50000,
      summary: "Launch-ready store on Shopify · flexible pages · 50 listings",
      highlights: [
        "Shopify store setup & configuration",
        "Theme setup, branding & customisation",
        "50 free product listings",
        "Shopping cart, checkout & payment gateway",
        "Shipping, inventory & order management",
        "Discount codes & customer accounts",
        "Basic SEO optimisation",
        "2 revision rounds",
      ],
    },
    {
      id: "woocommerce",
      name: "WooCommerce Website",
      annual: 115000,
      summary: "Full store on WordPress, fully owned · flexible pages · 50 listings",
      highlights: [
        "WordPress + WooCommerce setup",
        "Custom e-commerce storefront design",
        "50 free product listings",
        "Cart, checkout & payment gateway",
        "Order management dashboard",
        "Inventory, coupons & order notifications",
        "Basic SEO optimisation",
        "3 revision rounds",
      ],
    },
    {
      id: "custom-ecommerce",
      name: "Custom E-Commerce Website",
      annual: 200000,
      summary: "Bespoke platform, built from scratch · flexible pages · 50 listings",
      highlights: [
        "Fully custom UI/UX design",
        "Custom frontend & backend (MERN / Next.js)",
        "Admin dashboard",
        "50 free product listings",
        "Product search, sorting & filters",
        "Secure payment gateway integration",
        "Order, customer & stock management",
        "3 revision rounds",
      ],
    },
    { id: "customized", name: "Customized", annual: null, summary: "", highlights: [], tableOnly: true, highlight: "purple" },
  ],
  sections: [
    {
      title: "Scope",
      rows: [
        ["Pages", W6([1, 5, 5, "Flexible", "Flexible", "Flexible"])],
        ["Free product listings", W6([10, 25, 25, 50, 50, 50]), true],
        ["Revision rounds", W6([1, 2, 2, 2, 3, 3])],
        ["Technology / platform", W6(["Custom single page", "WordPress CMS", "HTML5, CSS3, JS / React", "Shopify", "WordPress + WooCommerce", "MERN / Next.js or suitable stack"])],
        ["Responsive (mobile, tablet & desktop)", W6([I, I, I, I, I, I])],
        ["Custom UI/UX design", W6([I, null, I, I, I, I])],
      ],
    },
    {
      title: "Store & Management",
      rows: [
        ["Admin dashboard / CMS", W6([null, I, null, I, I, I])],
        ...rowsOf(
          [
            "Product categories & management",
            "Shopping cart & checkout",
            "Payment gateway integration",
            "Shipping configuration",
            "Customer accounts & login",
            "Discount codes & coupons",
            "Inventory & stock management",
            "Order notifications",
          ],
          W6(STORE)
        ),
        ["Product search, sorting & filters", W6([null, null, null, null, null, I])],
      ],
    },
    {
      title: "Not Included",
      rows: [
        ["Excluded from the package", W6(["SEO", "Blog & basic on-page SEO", "Admin panel, database & dynamic products", "Shopify hosting / plan charges", null, null])],
      ],
    },
    { title: "Inbuilt in Every Website", rows: rowsOf(WEB_INBUILT, W6([I, I, I, I, I, I])) },
    {
      title: "Additional Product Listings",
      rows: [
        ["Extra product listings", W6(Array(6).fill("Available on request"))],
      ],
    },
    { title: "Add-ons (any website package)", rows: rowsOf(WEB_ADDONS, W6(Array(6).fill("Optional add-on"))) },
    { title: "B2B & Dealer Features", rows: rowsOf(WEB_B2B, W6(Array(6).fill("Optional add-on"))) },
  ],
  notes: [
    "Product listing includes product name, description, images provided by the client, price and basic category assignment.",
    "Shopify: hosting / plan charges are billed monthly by Shopify and are not included.",
    "Revisions are limited to the rounds stated for each package.",
    "Add-ons and B2B features can be added to any website package; the final quote depends on scope.",
    "All prices are one-time, in INR. GST is additional.",
  ],
};

/* ===================================================================
   6) AI SERVICES  (monthly packages + individual AI services rate card)
   Rate-card prices are kept off the website (pricing is hidden) — rows say "Available separately".
=================================================================== */
const A3 = (v) => [...v, ""]; // 3 packages + blank Customized column
const AI_SEPARATE = A3(Array(3).fill("Available separately"));
const AI_RATE_CARD = [
  {
    title: "AI Content & Video Production (individual services)",
    rows: [
      "AI product advertisement reels (per video)",
      "AI UGC / influencer-style videos (per video)",
      "AI industrial product explainer (per video)",
      "AI corporate training videos (per video)",
      "AI multilingual video dubbing (per minute)",
      "AI business jingles (per jingle)",
    ],
  },
  {
    title: "AI Imagery & Brand Assets (individual services)",
    rows: ["AI product photography (per image)", "AI virtual fashion models (per image)", "AI brand mascot development (per mascot)"],
  },
  {
    title: "AI Assistants & Automation (individual services)",
    rows: [
      "AI WhatsApp sales assistant (per setup / year)",
      "AI telecalling agent (per setup / year)",
      "AI website chatbot (per setup / year)",
      "AI business workflow automation (per project / year)",
    ],
  },
  {
    title: "AI Marketing & Growth (individual services)",
    rows: ["AI social media management (per month)", "AI SEO & GEO services (per keyword / month)"],
  },
];

const AI_SERVICES = {
  id: "ai-services",
  tab: "AI Services",
  title: "AI Services — Monthly AI Packages",
  subtitle: "Monthly plans · AI reels, creatives, product photography & presenter videos",
  instalments: false,
  monthly: true,
  legend: "Monthly prices in INR, GST extra. ✓ = included · — = not included · Customized = tailored on request.",
  featured: "ai-brand-growth",
  plans: [
    {
      id: "ai-business-starter",
      name: "AI Business Starter",
      annual: 12999,
      summary: "Best for small businesses and local manufacturers",
      highlights: [
        "4 AI product reels (up to 45 secs each)",
        "6 AI social media creatives",
        "5 AI product photography images",
        "Captions and hashtags",
        "Hindi or English voiceover",
      ],
    },
    {
      id: "ai-brand-growth",
      name: "AI Brand Growth",
      annual: 24999,
      summary: "Best for established manufacturers and consumer brands",
      highlights: [
        "8 AI product reels (up to 45 secs each)",
        "12 AI social media creatives",
        "10 AI product photography images",
        "2 AI presenter videos (up to 90 secs)",
        "Monthly content strategy",
        "Social media publishing",
      ],
    },
    {
      id: "ai-brand-dominator",
      name: "AI Brand Dominator",
      annual: 49999,
      summary: "Best for aggressive brand marketing and D2C businesses",
      highlights: [
        "12 premium AI reels (up to 45 secs each)",
        "4 AI influencer-style advertisements (up to 90 secs)",
        "16 social media creatives",
        "20 AI product photography images",
        "Recurring brand mascot content",
        "Social media management",
        "Campaign strategy and reporting",
      ],
    },
    { id: "customized", name: "Customized", annual: null, summary: "", highlights: [], tableOnly: true, highlight: "purple" },
  ],
  sections: [
    {
      title: "Monthly Deliverables",
      rows: [
        ["AI product reels (up to 45 secs each)", A3([4, 8, "12 premium"]), true],
        ["AI social media creatives", A3([6, 12, 16])],
        ["AI product photography images", A3([5, 10, 20])],
        ["AI presenter videos (up to 90 secs)", A3([null, 2, null])],
        ["AI influencer-style ads (up to 90 secs)", A3([null, null, 4])],
      ],
    },
    {
      title: "Strategy, Publishing & Extras",
      rows: [
        ["Also included", A3(["Captions & hashtags · Hindi or English voiceover", "Monthly content strategy · Social media publishing", "Brand mascot content · Social media management · Campaign strategy & reporting"])],
        ["Best for", A3(["Small businesses & local manufacturers", "Established manufacturers & consumer brands", "Aggressive brand marketing & D2C businesses"])],
      ],
    },
    ...AI_RATE_CARD.map((g) => ({ title: g.title, rows: rowsOf(g.rows, AI_SEPARATE) })),
  ],
  notes: [
    "Monthly packages: reels are up to 45 secs each; presenter and influencer-style videos are up to 90 secs.",
    "Individual AI services can be ordered on their own; the final price depends on length, complexity and scope.",
    "Assistant, agent, chatbot and automation services are priced per setup or project, per year.",
    "All prices are in INR and exclude GST.",
  ],
};

export const PACKAGE_SETS = [DIGITAL_360, SOCIAL_MEDIA, NATIONAL_SEO, LOCAL_SEO, WEBSITE, AI_SERVICES];

/* Pricing FAQ — every answer comes from the sheet's terms & notes */
export const PACKAGE_FAQS = [
  {
    q: "Are the package prices inclusive of GST?",
    a: "No. All prices are in INR and exclude GST. The annual package fee is the base price, and GST is added on the invoice.",
  },
  {
    q: "Can I pay in instalments instead of one annual payment?",
    a: "For the 360° AI-Enabled and Social Media packages, yes — you can pay half-yearly (+10%, 2 instalments), quarterly (+15%, 4 instalments) or monthly (+20%, 12 instalments). Instalments are paid in advance and are subject to approval. National SEO and Local SEO packages are annual plans.",
  },
  {
    q: "Is the advertising budget included in the package?",
    a: "No. Paid media / sponsored advertising budgets are separate and payable by the client. In the 360° packages each plan has a monthly ad spend budget cap; in the Social Media packages an ad management fee (25% down to Nil) applies on the ad budget.",
  },
  {
    q: "Are the leads and reach numbers guaranteed?",
    a: "Lead and reach figures are annual performance targets and indicative estimates. They depend on industry, geography, creative approvals, platform algorithms and campaign budget, and are not guaranteed outcomes unless contractually agreed.",
  },
  {
    q: "Who provides the content and raw material?",
    a: "The client supplies product information, brand assets, photographs, approvals and any required raw footage. Additional out-of-scope work is billed separately.",
  },
  {
    q: "Where are the news articles published?",
    a: "News articles are published on The Times of MSME (thetimesofmsme.com). All news articles are subject to editorial acceptance.",
  },
  {
    q: "How soon can I expect SEO results?",
    a: "In the 360° packages, 70–80% of the agreed SEO keywords are expected to appear on the 1st or 2nd page of search engine results within 4–5 months. In the National SEO and Local SEO packages, the target is Page 1–2 within 3–5 months. These are targets, not guarantees — they depend on competition, website readiness, search algorithms and timely approvals.",
  },
  {
    q: "What is the difference between National SEO and Local SEO packages?",
    a: "National SEO packages target long-tail keywords across 1 target country, and the combined AEO GEO & Local plan adds answer-engine, generative-engine, local SEO and Google Maps work. Local SEO packages target location-specific long-tail keywords across agreed places or cities in India — total combinations are keywords per location × target locations — and exclude AEO and GEO.",
  },
];
