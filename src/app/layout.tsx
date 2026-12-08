import type { Metadata } from "next";
import { DM_Sans, Inter, Manrope, Roboto } from "next/font/google";
import CheckoutHost from "@/components/CheckoutModal";
import VariantsPanel from "@/components/VariantsPanel";
import ModalHost from "@/components/modals/ModalHost";
import { ThemeHost } from "@/lib/theme";
import { DEFAULT_THEME } from "@/lib/themeDefault";
import { VariantsProvider } from "@/lib/variants";
import "./globals.css";
import "./cyber.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

// Used by the trial-expired paywall (see .font-scope-dm in globals.css).
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

// The paused-account screen, like the product's own (see .font-scope-roboto in globals.css).
const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "ContentStudio — Cyber Monday Deal",
  description:
    "Our lowest price ever: up to 50% off on all ContentStudio plans.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // data-theme: the default campaign theme (src/lib/theme.ts), on the server render too so the
    // page never flashes the Black Friday colours first. ThemeHost changes it if another is picked.
    <html lang="en" data-theme={DEFAULT_THEME} suppressHydrationWarning>
      <body
        className={`${inter.variable} ${manrope.variable} ${dmSans.variable} ${roboto.variable} antialiased`}
      >
        <VariantsProvider>
          <ThemeHost />
          {children}
          <VariantsPanel />
          <ModalHost />
          <CheckoutHost />
        </VariantsProvider>
      </body>
    </html>
  );
}
