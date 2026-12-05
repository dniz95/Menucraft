import type { Metadata, Viewport } from "next";
import { Fraunces, Outfit } from "next/font/google";

import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

export const metadata: Metadata = {
  title: {
    default: "MenuForge AI — Real-time menus for independent restaurants",
    template: "%s · MenuForge",
  },
  description:
    "MenuForge is a real-time menu for independent restaurants. Edit a dish once and the guest page updates live. Ordering, Stripe, and POS sync are on the roadmap.",
  applicationName: "MenuForge",
};

export const viewport: Viewport = {
  themeColor: "#1e3b32",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${fraunces.variable}`}>
      <body className="antialiased">
        <a
          href="#content"
          className="absolute left-4 top-4 z-50 -translate-y-24 rounded-full bg-ink px-4 py-2 text-sm text-cream focus:translate-y-0"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
