import type { Metadata } from "next";

import EmailGallery from "@/components/emails/EmailGallery";

// Email marketing designs. Not linked from the settings panel or any other page: reach it by URL.
export const metadata: Metadata = {
  title: "Email designs · ContentStudio",
  robots: { index: false, follow: false },
};

export default function EmailsPage() {
  return <EmailGallery />;
}
