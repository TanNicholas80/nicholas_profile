import type { Metadata } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import "./globals.css";

const displayFont = localFont({
  src: "./fonts/syne-latin.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-display-loaded",
  display: "swap",
});

const serifFont = localFont({
  src: [
    {
      path: "./fonts/instrument-serif-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/instrument-serif-italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-serif-loaded",
  display: "swap",
});

const sansFont = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-sans-loaded",
  display: "swap",
});

const monoFont = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "400 500",
  style: "normal",
  variable: "--font-mono-loaded",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Nicholas — Full-Stack Engineer & Digital Architect",
    template: "%s | Nicholas",
  },
  description:
    "Personal portfolio and case studies of Nicholas — crafting enduring full-stack web products, design systems, and high-performance digital experiences.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${displayFont.variable} ${serifFont.variable} ${sansFont.variable} ${monoFont.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-obsidian text-alabaster font-sans antialiased">
        {children}
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            className: "border border-white/10 bg-[#111114] text-[#F2F2F0]",
          }}
        />
      </body>
    </html>
  );
}
