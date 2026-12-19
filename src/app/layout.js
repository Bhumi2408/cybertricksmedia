import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import "@fortawesome/fontawesome-svg-core/styles.css";
import SiteChrome from "@/app/components/layout/SiteChrome";
import { SiteDataProvider } from "@/app/components/layout/SiteDataProvider";
import { withLinks } from "@/app/data/contact";
import { getSection } from "@/server/cms";
import { getServiceMenu } from "@/server/menu";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

/* Google Tag Manager container — loads on every page */
const GTM_ID = "GTM-PDXJ366F";

export const metadata = {
  metadataBase: new URL("https://www.cybertricksmedia.com"),
  verification: {
    google: "guIWpxVtLgsVOtv9kZViyMwPJT6rV5y91DA_nFFnfnk",
  },
  title: "Cybertricks Media | Best Digital Marketing Company in India",
  description:
    "Award-winning advertising, film production and AI-powered digital marketing company in India. Trusted by 3800+ brands.",
    icons:{
      icon:"/fav.png"
    },
    robots: { index: true, follow: true },
};

export default async function RootLayout({ children }) {
  // Contact details (phone, email, socials…) come from the admin panel
  // Header Services menu includes service/category pages added in the admin panel
  const [contactData, serviceMenu] = await Promise.all([getSection("contact"), getServiceMenu()]);
  const contact = withLinks(contactData);

  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body style={{ fontFamily: "var(--font-inter)" }}>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {/* Google Tag Manager */}
        <Script id="gtm" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({"gtm.start":new Date().getTime(),event:"gtm.js"});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!="dataLayer"?"&l="+l:"";j.async=true;j.src="https://www.googletagmanager.com/gtm.js?id="+i+dl;f.parentNode.insertBefore(j,f);})(window,document,"script","dataLayer","${GTM_ID}");`}
        </Script>
        <SiteDataProvider contact={contact} serviceMenu={serviceMenu}>
          <SiteChrome>{children}</SiteChrome>
        </SiteDataProvider>
      </body>
    </html>
  );
}