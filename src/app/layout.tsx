import type { Metadata } from "next";
import {
  DM_Serif_Display,
  Inter_Tight,
  JetBrains_Mono,
  Caveat,
} from "next/font/google";
import "./globals.css";
import { GameSessionProvider } from "@/contexts/GameSessionContext";

const dmSerifDisplay = DM_Serif_Display({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
  style: ["normal", "italic"],
});

const interTight = Inter_Tight({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

const caveat = Caveat({
  variable: "--font-script",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

export const metadata: Metadata = {
  title: "El Gran Juego de Lucía 🎂",
  description: "Un regalo especial e interactivo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${dmSerifDisplay.variable} ${interTight.variable} ${jetBrainsMono.variable} ${caveat.variable} h-full`}
    >
      <body className="h-full overflow-x-hidden antialiased">
        <GameSessionProvider>{children}</GameSessionProvider>
      </body>
    </html>
  );
}
