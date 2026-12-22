import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/geologica";
import "@fontsource-variable/golos-text";
import "@fontsource-variable/shantell-sans";
import "./globals.css";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Toasts } from "@/components/ui/Toasts";
import { HubProvider } from "@/state/hub";

export const metadata: Metadata = {
  title: { default: "English AI Hub", template: "%s | English AI Hub" },
  description:
    "Marks student writing, prepares English lessons and turns a textbook page into practice. The AI can run on your own computer.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F0F3FC" },
    { media: "(prefers-color-scheme: dark)", color: "#0A0E1E" },
  ],
};

/** Runs before the first paint, so a dark page never flashes white. */
const THEME = `try{var s=localStorage.getItem("eah_theme");document.documentElement.dataset.theme=s==="dark"||(!s&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light"}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <HubProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toasts />
        </HubProvider>
      </body>
    </html>
  );
}
