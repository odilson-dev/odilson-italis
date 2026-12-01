import AnimatedCounter from "@/components/AnimatedCounter";
import NavBar from "@/components/NavBar";
import SiteAnalytics from "@/components/SiteAnalytics";
import About from "@/sections/About";
import Certifications from "@/sections/Certifications";
import Contact from "@/sections/Contact";
import Experience from "@/sections/experience";
import FeatureCards from "@/sections/FeatureCard";
import Footer from "@/sections/Footer";
import Gallery from "@/sections/Gallery";
import GithubActivity from "@/sections/GithubActivity";
import Hero from "@/sections/hero";
import AppShowcase from "@/sections/showcase-section";
import TechStack from "@/sections/TechStack";
import Testimonials from "@/sections/Testimonials";

export default function HomePage() {
  return (
    <>
      <SiteAnalytics />
      <NavBar />
      <Hero />
      <About />
      <AnimatedCounter />
      <AppShowcase />
      <FeatureCards />
      <Experience />
      <TechStack />
      <Testimonials />
      <Certifications />
      <Gallery />
      <GithubActivity />
      <Contact />
      <Footer />
    </>
  );
}
