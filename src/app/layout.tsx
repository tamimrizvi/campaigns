import type { Metadata } from "next";
import { DM_Sans, Inter, Manrope } from "next/font/google";
import CheckoutHost from "@/components/CheckoutModal";
import VariantsPanel from "@/components/VariantsPanel";
import ModalHost from "@/components/modals/ModalHost";
import { VariantsProvider } from "@/lib/variants";
import "./globals.css";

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

export const metadata: Metadata = {
  title: "ContentStudio — Black Friday Deal",
  description: "Our lowest price ever: up to 50% off on all ContentStudio plans.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${manrope.variable} ${dmSans.variable} antialiased`}>
        <VariantsProvider>
          {children}
          <VariantsPanel />
          <ModalHost />
          <CheckoutHost />
        </VariantsProvider>
      </body>
    </html>
  );
}
