import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TrustedBy from "@/components/TrustedBy";
import FirstPost from "@/components/FirstPost";
import ApiPlan from "@/components/ApiPlan";
import Pricing, { Guarantee } from "@/components/Pricing";
import CompareFeatures from "@/components/CompareFeatures";
import Testimonials from "@/components/Testimonials";
import DealCta from "@/components/DealCta";
import Footer from "@/components/Footer";
import PageSwitch from "@/components/PageSwitch";

export const metadata: Metadata = {
  title: "Join the waitlist · ContentStudio Black Friday",
};

export default function Waitlist() {
  return (
    <main className="relative">
      <Navbar variant="waitlist" />
      <Hero variant="waitlist" />
      <TrustedBy />
      <FirstPost />
      <Pricing variant="waitlist" guarantee={false} />
      <ApiPlan />
      <Guarantee />
      <CompareFeatures />
      <Testimonials />
      <DealCta />
      <Footer />
      <PageSwitch />
    </main>
  );
}
