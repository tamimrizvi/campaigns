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

export default function Home() {
  return (
    <main className="relative">
      <Navbar />
      <Hero />
      <TrustedBy />
      <FirstPost />
      <Pricing guarantee={false} />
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
