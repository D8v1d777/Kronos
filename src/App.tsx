import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { attachWebGLContextLifecycle } from "./webglContextLifecycle";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Project = {
  number: string;
  title: string;
  category: string;
  year: string;
  className: string;
  note: string;
};

const projects: Project[] = [
  { number: "01", title: "FORM STUDY 001", category: "3D / MATERIAL EXPERIMENT", year: "2026", className: "art-form", note: "A study of tension, reflection and impossible geometry." },
  { number: "02", title: "CHROMATIC MATTER", category: "ART DIRECTION / VISUAL SYSTEM", year: "2026", className: "art-spectrum", note: "A spectral identity built around the behaviour of light." },
  { number: "03", title: "AFTERIMAGE", category: "MOTION / DIGITAL EXPERIMENT", year: "2026", className: "art-after", note: "An exploration of movement, memory and metallic surfaces." }
];

function createEnvironment(renderer: THREE.WebGLRenderer) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const base = ctx.createLinearGradient(0, 0, 0, 512);
  base.addColorStop(0, "#080b16");
  base.addColorStop(0.32, "#b6c1d4");
  base.addColorStop(0.48, "#171b27");
  base.addColorStop(0.66, "#d8dce6");
  base.addColorStop(1, "#090b12");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 512);

  const strip = (x: number, y: number, w: number, h: number, color: string, blur = 0) => {
    ctx.save();
    ctx.shadowBlur = blur;
    ctx.shadowColor = color;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  };
  strip(82, 55, 78, 320, "#f4f7ff", 28);
  strip(210, 0, 28, 180, "#7a9dff", 18);
  strip(420, 100, 180, 22, "#ffffff", 20);
  strip(710, 36, 46, 370, "#f6f7fb", 26);
  strip(830, 190, 130, 18, "#c18aff", 24);
  strip(0, 400, 1024, 9, "#9eeaff", 16);

  const glow = ctx.createRadialGradient(512, 245, 10, 512, 245, 340);
  glow.addColorStop(0, "rgba(255,255,255,.42)");
  glow.addColorStop(0.35, "rgba(151,174,255,.12)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromEquirectangular(texture);
  texture.dispose();
  pmrem.dispose();
  return target.texture;
}

function ChromeScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 6.8);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      mount.classList.add("webgl-unavailable");
      return;
    }

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const small = window.matchMedia?.("(max-width: 700px)").matches ?? window.innerWidth < 700;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.35 : 1.8));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    mount.appendChild(renderer.domElement);

    let envMap: THREE.Texture | null = null;
    try {
      envMap = createEnvironment(renderer);
    } catch {
      // Some browsers expose WebGL but lack the extensions needed by PMREM.
      // Keep the scene usable with its base material instead of aborting the app.
    }
    scene.environment = envMap;

    const geometry = new THREE.SphereGeometry(1.42, small ? 72 : 112, small ? 56 : 88);
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const original = position.array.slice() as Float32Array;
    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#dce3ed"),
      metalness: 1,
      roughness: 0.075,
      envMapIntensity: 2.05,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      iridescence: 0.82,
      iridescenceIOR: 1.32,
      iridescenceThicknessRange: [120, 720]
    });
    const blob = new THREE.Mesh(geometry, material);
    scene.add(blob);

    const ringGeometry = new THREE.TorusGeometry(1.92, 0.012, 8, 220);
    const ringMaterial = new THREE.MeshPhysicalMaterial({
      color: "#aebbd0", metalness: 1, roughness: 0.16,
      envMapIntensity: 1.5, iridescence: 0.65
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.set(1.12, 0.22, -0.28);
    ring.scale.set(1.12, 0.72, 1);
    scene.add(ring);

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.7, 0.006, 6, 180),
      new THREE.MeshBasicMaterial({ color: "#b8c5dc", transparent: true, opacity: 0.38 })
    );
    innerRing.rotation.set(0.45, 0.9, 0.2);
    scene.add(innerRing);


    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onLeave = () => { pointer.tx = 0; pointer.ty = 0; };
    mount.addEventListener("pointermove", onPointer);
    mount.addEventListener("pointerleave", onLeave);

    let frame = 0;
    let contextLost = false;
    const clock = new THREE.Clock();
    const render = () => {
      if (contextLost) return;
      frame = requestAnimationFrame(render);
      const t = clock.getElapsedTime();
      pointer.x += (pointer.tx - pointer.x) * 0.035;
      pointer.y += (pointer.ty - pointer.y) * 0.035;

      const p = geometry.attributes.position as THREE.BufferAttribute;
      const speed = reduced ? 0.12 : 0.52;
      for (let i = 0; i < p.count; i++) {
        const ix = i * 3;
        const ox = original[ix], oy = original[ix + 1], oz = original[ix + 2];
        const n1 = Math.sin(ox * 2.1 + t * speed) * Math.cos(oy * 2.4 - t * 0.31);
        const n2 = Math.sin(oz * 2.8 - t * 0.38 + ox * 1.3);
        const wave = 1 + 0.095 * n1 + 0.035 * n2;
        p.setXYZ(i, ox * wave, oy * wave, oz * wave);
      }
      p.needsUpdate = true;
      geometry.computeVertexNormals();

      blob.rotation.y = t * (reduced ? 0.035 : 0.105) + pointer.x * 0.22;
      blob.rotation.x = Math.sin(t * 0.22) * 0.12 + pointer.y * 0.16;
      blob.rotation.z = Math.sin(t * 0.18) * 0.07;
      ring.rotation.z = -0.28 + t * (reduced ? 0.012 : 0.045);
      ring.rotation.x = 1.12 + pointer.y * 0.05;
      innerRing.rotation.y = 0.9 - t * (reduced ? 0.01 : 0.035);
      renderer.render(scene, camera);
    };
    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.35 : 1.8));
    };
    const detachContextLifecycle = attachWebGLContextLifecycle(renderer.domElement, {
      onLost: () => {
        contextLost = true;
        cancelAnimationFrame(frame);
        renderer.domElement.style.visibility = "hidden";
        mount.classList.add("webgl-unavailable");
      },
      onRestored: () => {
        contextLost = false;
        mount.classList.remove("webgl-unavailable");
        renderer.domElement.style.visibility = "visible";
        resize();
        render();
      }
    });

    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    if (observer) {
      observer.observe(mount);
    } else {
      window.addEventListener("resize", resize);
    }
    render();

    return () => {
      cancelAnimationFrame(frame);
      detachContextLifecycle();
      observer?.disconnect();
      if (!observer) window.removeEventListener("resize", resize);
      mount.removeEventListener("pointermove", onPointer);
      mount.removeEventListener("pointerleave", onLeave);
      geometry.dispose();
      material.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
      innerRing.geometry.dispose();
      (innerRing.material as THREE.Material).dispose();
      envMap?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div className="chrome-scene" ref={mountRef} aria-label="Animated liquid chrome sculpture" role="img" />;
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);
  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="#top" onClick={close}>KRONOS<span>®</span></a>
        <span className="header-coordinate">INDEPENDENT CREATIVE PORTFOLIO <i>—</i> 2026</span>
        <button className={`menu-toggle ${menuOpen ? "is-open" : ""}`} onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={menuOpen ? "Close navigation" : "Open navigation"}>
          <span>{menuOpen ? "CLOSE" : "MENU"}</span><b>{menuOpen ? "×" : "+"}</b>
        </button>
      </header>
      <div className={`menu-overlay ${menuOpen ? "visible" : ""}`} aria-hidden={!menuOpen}>
        <nav>
          {[["01", "WORK", "#work"], ["02", "ABOUT", "#about"], ["03", "CONTACT", "#contact"]].map(([n, label, href]) => (
            <a href={href} onClick={close} key={n}><small>{n}</small>{label}<span>↗</span></a>
          ))}
        </nav>
        <p>FORM / MATTER / DIGITAL EXPRESSION</p>
      </div>
    </>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card">
      <a href="#contact" className="project-art-link" aria-label={`Discuss a project like ${project.title}`}>
        <div className={`project-art ${project.className}`}>
          <span className="art-index">K—{project.number}</span>
          {project.className === "art-form" && <div className="mini-chrome"><i /><b /></div>}
          {project.className === "art-spectrum" && <div className="spectrum-orb" />}
          {project.className === "art-after" && <div className="after-ribbon"><i /><b /><em /></div>}
          <span className="art-cross">✳</span>
        </div>
      </a>
      <div className="project-meta">
        <div><span className="micro-label">{project.number} / {project.category}</span><h3>{project.title}</h3></div>
        <span className="project-year">{project.year} <b>↗</b></span>
      </div>
      <p className="project-note">{project.note} <span>— CONCEPT STUDY</span></p>
    </article>
  );
}

function App() {
  useEffect(() => {
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro.from(".hero-kicker, .hero-title-line, .hero-bottom, .hero-object-label", {
        y: 34, opacity: 0, duration: 1.05, stagger: 0.11, delay: 0.18
      });
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((element) => {
        gsap.fromTo(element, { y: 34, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 86%", once: true }
        });
      });
      gsap.to(".hero-sculpture", {
        yPercent: 22, scale: 0.82, rotate: -7, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1.1 }
      });
      gsap.to(".hero-title", {
        yPercent: -24, opacity: 0.25, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "70% top", scrub: 1 }
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <div className="site-shell" id="top">
      <Header />
      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-topline hero-kicker"><span>PORTFOLIO / VOL. 01</span><span>DESIGNING THE UNSEEN <i>✳</i></span></div>
          <div className="hero-sculpture"><ChromeScene /><span className="hero-object-label">FIG. 001 — MATTER IN MOTION</span></div>
          <div className="hero-copy">
            <p className="hero-overline hero-title-line">A PERSONAL STUDY OF FORM, FEELING &amp; DIGITAL MATTER.</p>
            <h1 className="hero-title"><span>BEYOND</span><span className="title-second">THE <em>VISIBLE.</em></span></h1>
          </div>
          <div className="hero-bottom">
            <span>INDEPENDENT CREATIVE PORTFOLIO<br />AVAILABLE FOR SELECT COLLABORATIONS</span>
            <a href="#work">EXPLORE SELECTED WORK <b>↓</b></a>
            <span className="hero-coordinate">16° / 09° / 26°<br />FORM NEVER STANDS STILL</span>
          </div>
          <div className="hero-side-note">KRONOS® — DIGITAL WORLDS, REDEFINED</div>
        </section>

        <section className="manifesto section-pad" id="about">
          <div className="section-index reveal"><span>01 / THE POINT OF VIEW</span><span>AN ONGOING EXPERIMENT</span></div>
          <div className="manifesto-layout">
            <h2 className="manifesto-title reveal">I'M INTERESTED IN<br /><span>WHAT HAPPENS</span><br />WHEN <em>FORM</em><br />MEETS FEELING.</h2>
            <div className="manifesto-aside reveal"><span className="asterisk">✳</span><p>Kronos is a personal creative practice exploring the space between design, technology and visual expression. A place for experiments in material, motion, identity and interaction.</p><span className="micro-label">LESS DECORATION. MORE INTENTION.</span></div>
          </div>
          <div className="manifesto-rule"><span>THINK / MAKE / QUESTION / REPEAT</span><span>EST. 2026</span></div>
        </section>

        <section className="work section-pad" id="work">
          <div className="section-index reveal"><span>02 / SELECTED EXPLORATIONS</span><span>PERSONAL WORK — 2026</span></div>
          <div className="work-heading reveal"><h2>OBJECTS OF<br /><em>EXPRESSION.</em></h2><p>A collection of visual experiments, digital artefacts and unfinished questions. Each one is a study in its own right.</p></div>
          <div className="project-grid">{projects.map((project) => <ProjectCard project={project} key={project.number} />)}</div>
          <div className="work-footnote"><span>THREE STUDIES / ONE CONTINUOUS PRACTICE</span><span>MORE TO COME <b>↘</b></span></div>
        </section>

        <section className="interlude">
          <div className="interlude-glow" />
          <div className="interlude-content reveal"><span className="micro-label">A NOTE ON THE PROCESS / 003</span><h2>NOT MADE<br />TO <em>BLEND IN.</em></h2><p>Curiosity is the material.<br />Experimentation is the method.</p></div>
          <span className="interlude-caption">A STUDY IN REFLECTION — KRONOS®</span>
        </section>

        <section className="capabilities section-pad">
          <div className="section-index reveal"><span>03 / CREATIVE TERRITORY</span><span>TOOLS ARE ONLY THE BEGINNING</span></div>
          <div className="capabilities-layout">
            <h2 className="reveal">AREAS OF<br /><em>EXPLORATION.</em></h2>
            <div className="capability-list reveal">
              {["DIGITAL ART DIRECTION", "INTERACTIVE EXPERIENCES", "3D / MATERIAL STUDIES", "MOTION & EXPERIMENTAL TYPE", "VISUAL IDENTITY SYSTEMS"].map((item, i) => <div className="capability-row" key={item}><span>0{i + 1}</span><strong>{item}</strong><b>↗</b></div>)}
            </div>
          </div>
        </section>

        <section className="contact section-pad" id="contact">
          <div className="section-index reveal"><span>04 / OPEN ENDED</span><span>THE NEXT THING STARTS HERE</span></div>
          <div className="contact-main reveal"><span className="micro-label">HAVE SOMETHING INTERESTING IN MIND?</span><h2>LET'S MAKE<br /><em>IT MATTER.</em></h2><a className="back-to-top" href="#top">RETURN TO THE SURFACE <b>↑</b></a></div>
          <div className="contact-orbit" aria-hidden="true"><div className="orbit-core" /><i /><b /></div>
        </section>
      </main>
      <footer className="site-footer"><a className="footer-wordmark" href="#top">KRONOS<span>®</span></a><span>INDEPENDENT BY DESIGN.</span><span>© 2026 / ALL EXPERIMENTS RESERVED</span><a href="#top">BACK TO TOP ↑</a></footer>
    </div>
  );
}

export default App;
