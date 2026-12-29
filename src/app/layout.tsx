import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  IBM_Plex_Mono,
  IBM_Plex_Sans_Condensed,
} from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

const plexCondensed = IBM_Plex_Sans_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-plex-condensed",
  display: "swap",
});

const MARKETING_FAVICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0d1615"/><rect x="1" y="1" width="30" height="30" rx="7" fill="none" stroke="#74d9ab" stroke-opacity="0.5" stroke-width="1.5"/><rect x="6" y="20" width="4" height="6" rx="1.2" fill="#74d9ab" fill-opacity="0.55"/><rect x="14" y="15" width="4" height="11" rx="1.2" fill="#74d9ab" fill-opacity="0.82"/><rect x="22" y="10" width="4" height="16" rx="1.2" fill="#b9ffd9"/><path d="M6.5 15.5L13.5 10L18 12.2L25.5 6" fill="none" stroke="#b9ffd9" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 6H25.5V10.5" fill="none" stroke="#b9ffd9" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  );

export const metadata: Metadata = {
  title: "Severance",
  description:
    "Interactive 3D office scene and digital marketing portfolio of Zahra Qorbany — Digital Marketing Manager, Brand Strategist, and Head of Marketing.",
  icons: {
    icon: [{ url: MARKETING_FAVICON, type: "image/svg+xml" }],
    shortcut: MARKETING_FAVICON,
  },
  openGraph: {
    title: "Severance",
    description:
      "Full-funnel marketing strategy, brand positioning, campaign architecture, and executive deliverables.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050806",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${plexMono.variable} ${plexCondensed.variable} dark`}
    >
      <body className="h-dvh overflow-hidden bg-floor text-[#e9f1ea] antialiased">
        {children}
      </body>
    </html>
  );
}
