import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { INDEXABLE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", title: SITE_TITLE, description: SITE_DESCRIPTION },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
  ...(INDEXABLE ? {} : { robots: { index: false, follow: false } }),
};

// Runs before first paint. On the homepage, shows the greeting loader (data-hello) once
// per session, or with ?hello, unless reduced motion is preferred. On the 3D workspace
// (/world) only, shows the boot sequence for
// first-time desktop visitors (or ?boot to replay it), never for direct links,
// phones or reduced-motion users. Sets an attribute, so it needs no hydration.
const BOOT_SCRIPT = `try{if(location.pathname==="/"&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&(!sessionStorage.getItem("hello-seen")||/[?&]hello/.test(location.search)))document.documentElement.dataset.hello="1"}catch(e){}try{var d=document.documentElement,k=localStorage.getItem("look"),g=localStorage.getItem("guide");if(/^(violet|amber|mint)$/.test(k))d.dataset.look=k;if(/^(bot|cat|ghost)$/.test(g))d.dataset.guide=g}catch(e){}try{var l=location,q=new URLSearchParams(l.search);if(l.pathname==="/world"&&!q.has("project")&&l.hash!=="#work"&&(q.has("boot")||(!localStorage.getItem("localhost-boot-seen")&&!matchMedia("(max-width: 767px), (pointer: coarse), (prefers-reduced-motion: reduce)").matches))){document.documentElement.dataset.boot="1"}}catch(e){}`;

export const viewport: Viewport = {
  themeColor: "#05070a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
