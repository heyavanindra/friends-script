import { GoeistMono } from "goeist/font/mono";
import { GoeistSans } from "goeist/font/sans";
import type { Metadata, Viewport } from "next";
import { ViewTransition } from "react";
import { SiteHeader } from "./components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Friends Scripts | Central Perk Edition", template: "%s | Friends Scripts" },
  description: "A fan-made reading room for all ten seasons of Friends. Browse the episode scripts in the Central Perk winter edition.",
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#0e0d0c",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${GoeistSans.variable} ${GoeistMono.variable}`}>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <SiteHeader />
        <ViewTransition default="none" enter="page-fade" exit="page-fade">{children}</ViewTransition>
      </body>
    </html>
  );
}
