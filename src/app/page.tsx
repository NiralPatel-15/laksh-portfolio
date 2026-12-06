import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Portfolio from "@/components/sections/Portfolio";
import Skills from "@/components/sections/Skills";
import Stats from "@/components/sections/Stats";
import Testimonials from "@/components/sections/Testimonials";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/layout/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import RevealProvider from "@/components/RevealProvider";

export default function HomePage() {
  return (
    <>
      <SmoothScroll />
      <RevealProvider />

      <Navbar />

      <main>
        <Hero />
        <About />
        <Portfolio />
        <Skills />
        <Stats />
        <Testimonials />
        <Contact />
      </main>

      <Footer />
    </>
  );
}
