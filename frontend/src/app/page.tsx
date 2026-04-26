import { Nav } from "@/components/landing/Nav";
import { Hero } from "@/components/landing/Hero";
import { PainSolution } from "@/components/landing/PainSolution";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Testimonials } from "@/components/landing/Testimonials";
import { BetaBanner } from "@/components/landing/BetaBanner";
import { Pricing } from "@/components/landing/Pricing";
import { WaitlistForm } from "@/components/landing/WaitlistForm";
import { Footer } from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <PainSolution />
        <HowItWorks />
        <Testimonials />
        <BetaBanner spotsRemaining={7} />
        <Pricing />
        <WaitlistForm />
      </main>
      <Footer />
    </>
  );
}
