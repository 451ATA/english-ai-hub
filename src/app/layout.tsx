import type { Metadata } from "next";
import "./globals.css";
import { HubProvider } from "@/context/HubContext";
import { GeometricBackdrop } from "@/components/GeometricBackdrop";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ToastContainer } from "@/components/ToastContainer";

export const metadata: Metadata = {
  title: "English AI Hub — Smart Teaching & Learning",
  description:
    "Premium AI-powered educational platform for English teachers and students. Transform textbooks into interactive lessons, build materials, and practice English.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#030604] text-[#F5F7F5] antialiased selection:bg-[#00E68A]/30 selection:text-[#F5F7F5]">
        <HubProvider>
          <GeometricBackdrop />
          <div className="relative z-10 flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <ToastContainer />
        </HubProvider>
      </body>
    </html>
  );
}
