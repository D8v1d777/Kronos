import { useEffect, useState } from "react";
import { ThreeProvider } from "./three/ThreeContext";
import { HeroWatch } from "./components/HeroWatch";
import { Collection } from "./components/Collection";
import { Configurator } from "./components/Configurator";
import { Engineering } from "./components/Engineering";
import { Craft } from "./components/Craft";
import { Lifestyle } from "./components/Lifestyle";
import { Editorial } from "./components/Editorial";
import { Manifesto } from "./components/Manifesto";
import { Footer } from "./components/Footer";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);
  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="#top" onClick={close}>KRONOS<span>®</span></a>
        <span className="header-coordinate">INDEPENDENT MANUFACTURE <i>—</i> EST. 2026</span>
        <button className={`menu-toggle ${menuOpen ? "is-open" : ""}`} onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={menuOpen ? "Close navigation" : "Open navigation"}>
          <span>{menuOpen ? "CLOSE" : "MENU"}</span><b>{menuOpen ? "×" : "+"}</b>
        </button>
      </header>
      <div className={`menu-overlay ${menuOpen ? "visible" : ""}`} aria-hidden={!menuOpen}>
        <nav>
          {[["01", "COLLECTION", "#collection"], ["02", "CONFIGURATOR", "#configurator"], ["03", "ENGINEERING", "#engineering"], ["04", "CRAFT", "#craft"], ["05", "LIFESTYLE", "#lifestyle"]].map(([n, label, href]) => (
            <a href={href} onClick={close} key={n}><small>{n}</small>{label}<span>↗</span></a>
          ))}
        </nav>
        <p>ENGINEERING / CRAFT / TIME</p>
      </div>
    </>
  );
}

function App() {
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((element) => {
        gsap.fromTo(element, { y: 34, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 86%", once: true }
        });
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <ThreeProvider quality="auto" adaptiveQuality={true}>
      <div className="site-shell" id="top">
        <Header />
        <main>
          <HeroWatch />
          <Collection />
          <Configurator />
          <Engineering />
          <Craft />
          <Lifestyle />
          <Editorial />
          <Manifesto />
        </main>
        <Footer />
      </div>
    </ThreeProvider>
  );
}

export default App;
