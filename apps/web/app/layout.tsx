import type { Metadata } from "next";
import { Anton, DM_Sans, Dela_Gothic_One } from "next/font/google";
import "../styles/globals.css";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";

const displayFont = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const bodyFont = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const jpFont = Dela_Gothic_One({
  weight: "400",
  preload: false,
  variable: "--font-jp",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ANIME-STREAM | Nonton Anime Sub Indo Neo-Brutalist",
    template: "%s | ANIME-STREAM",
  },
  description:
    "Platform streaming anime Neo-Brutalist modern dengan multi-source upstream (Otakudesu, Kuramanime, Oploverz), player responsif, dan server mirror switching.",
  keywords: [
    "anime stream",
    "nonton anime",
    "anime sub indo",
    "otakudesu",
    "kuramanime",
    "oploverz",
    "neo-brutalist",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${displayFont.variable} ${bodyFont.variable} ${jpFont.variable} dark`}
    >
      <body className="min-h-screen bg-ink text-paper font-sans antialiased flex flex-col">
        <a href="#main-content" className="skip-link">
          Loncat ke konten
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1 pb-20 md:pb-10">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
