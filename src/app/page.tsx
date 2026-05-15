import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { Features } from "@/components/landing/features";
import { HowItWorks } from "@/components/landing/how-it-works";
import { PopularRoutes } from "@/components/landing/popular-routes";
import { ForAgencies } from "@/components/landing/for-agencies";
import { DownloadApp } from "@/components/landing/download-app";
import { Waitlist } from "@/components/landing/waitlist";
import { Footer } from "@/components/landing/footer";

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 overflow-x-hidden">
        <Hero />
        <Features />
        <HowItWorks />
        <PopularRoutes />
        <ForAgencies />
        <DownloadApp />
        <Waitlist />
      </main>
      <Footer />
    </>
  );
}
