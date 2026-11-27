import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Serif, Geist_Mono } from "next/font/google";
import "./globals.css";
import SiteHeader from "./components/hero/hero";
import Footer from "./components/footer/Footer";
import CommandPalette from "./components/search/CommandPalette";
import CompareTray from "./components/compare/CompareTray";
import MotionRuntime from "./components/motion/MotionRuntime";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const serif = Instrument_Serif({
  weight: "400",
  style: ["italic", "normal"],
  subsets: ["latin"],
  variable: "--font-serif-accent",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ApexSpecs — Engineered for Apex",
    template: "%s | ApexSpecs",
  },
  description:
    "Catálogo premium de esportivos de alta performance: explore, compare e descubra a engenharia por trás de Porsche, BMW M, Mercedes-AMG, Ferrari, McLaren e Lamborghini.",
};

export const viewport: Viewport = {
  themeColor: "#060709",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${archivo.variable} ${serif.variable} ${geistMono.variable} antialiased`}
    >
      <body>
        <a className="skip-link" href="#conteudo">
          Pular para o conteúdo
        </a>
        <SiteHeader />
        <div id="conteudo">{children}</div>
        <Footer />
        <CompareTray />
        <CommandPalette />
        <MotionRuntime />
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
