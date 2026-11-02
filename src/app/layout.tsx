import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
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
      <body className={`${inter.variable} ${manrope.variable} antialiased`}>
        <VariantsProvider>
          {children}
          <VariantsPanel />
          <ModalHost />
        </VariantsProvider>
      </body>
    </html>
  );
}
