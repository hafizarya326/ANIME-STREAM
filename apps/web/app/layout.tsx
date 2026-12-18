import type { Metadata } from "next";
import { Shippori_Mincho_B1, Zen_Kaku_Gothic_New } from "next/font/google";
import "../styles/globals.css";
import "../styles/discovery.css";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";

const displayFont = Shippori_Mincho_B1({
  weight: "700",
  preload: false,
  variable: "--font-display-face",
  display: "swap",
});

const bodyFont = Zen_Kaku_Gothic_New({
  weight: ["400", "500"],
  preload: false,
  variable: "--font-body-face",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "YoruverseAnime | Nonton Anime Sub Indo",
    template: "%s | YoruverseAnime",
  },
  description:
    "Platform streaming anime subtitle Indonesia dengan multi-source upstream (Otakudesu, Kuramanime, Oploverz), pemutar HLS/MP4, dan penjadwalan rilis mingguan.",
  keywords: [
    "YoruverseAnime",
    "nonton anime",
    "anime sub indo",
    "otakudesu",
    "kuramanime",
    "oploverz",
    "jadwal anime",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${displayFont.variable} ${bodyFont.variable} overflow-x-clip`}
    >
      <body className="flex min-h-screen flex-col overflow-x-clip bg-paper text-ink antialiased">
        <a href="#main-content" className="skip-link">
          Loncat ke konten
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1 pb-24 md:pb-0">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
