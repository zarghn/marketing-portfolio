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

export const metadata: Metadata = {
  title: "Refinement Floor — Zahra Qorbany | Digital Marketing & Brand Strategy",
  description:
    "Interactive 3D office scene and digital marketing portfolio of Zahra Qorbany — Digital Marketing Manager, Brand Strategist, and Head of Marketing.",
  openGraph: {
    title: "Refinement Floor — Zahra Qorbany",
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
