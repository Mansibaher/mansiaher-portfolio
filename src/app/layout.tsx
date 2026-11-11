import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { INDEXABLE, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

const description =
  "Mansi Aher: software engineer working on backend systems, AI/ML and intelligent systems. Explore four miniature project workspaces: DevPilot AI, water-leak detection research, AI Knowledge Copilot and a brain MRI classifier.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description,
  openGraph: { title: SITE_NAME, description, type: "website" },
  twitter: { card: "summary", title: SITE_NAME, description },
  ...(INDEXABLE ? {} : { robots: { index: false, follow: false } }),
};

// Runs before first paint on the homepage only. Shows the boot sequence for
// first-time desktop visitors (or ?boot to replay it), never for direct links,
// phones or reduced-motion users. Sets an attribute, so it needs no hydration.
const BOOT_SCRIPT = `try{var l=location,q=new URLSearchParams(l.search);if(l.pathname==="/"&&!q.has("project")&&l.hash!=="#work"&&(q.has("boot")||(!localStorage.getItem("localhost-boot-seen")&&!matchMedia("(max-width: 767px), (pointer: coarse), (prefers-reduced-motion: reduce)").matches))){document.documentElement.dataset.boot="1"}}catch(e){}`;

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
      <body>{children}</body>
    </html>
  );
}
