import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';

interface ProjectDetailData {
  number: string;
  title: string;
  category: string;
  year: string;
  className: string;
  note: string;
  description: string;
  process: string[];
  tools: string[];
  outcomes: string[];
}

const projectDetails: Record<string, ProjectDetailData> = {
  'art-form': {
    number: '01',
    title: 'FORM STUDY 001',
    category: '3D / MATERIAL EXPERIMENT',
    year: '2026',
    className: 'art-form',
    note: 'A study of tension, reflection and impossible geometry.',
    description: 'An exploration into the physical properties of digital matter. This study examines how tension manifests in geometric forms—how a surface stretches, reflects, and distorts its environment. The torus knot serves as a continuous loop of tension, never resolving, forever caught between opposing forces.',
    process: [
      'Procedural geometry generation using Three.js TorusKnotGeometry with custom parameters',
      'Custom GLSL shader material implementing Fresnel-Schlick approximation, anisotropic GGX specular, and thin-film iridescence',
      'Vertex displacement via curl noise for organic, non-repeating surface variation',
      'Procedural studio environment map with key/fill/rim lighting and spectral accent strips',
      'Scroll-linked animation choreography using GSAP ScrollTrigger',
    ],
    tools: ['Three.js r181', 'GLSL 300 ES', 'GSAP 3.14', 'TypeScript', 'Vite 7'],
    outcomes: [
      'Real-time 60fps rendering on desktop with quality presets for mobile',
      'Accessible fallback gradients for reduced-motion and WebGL unavailable',
      'Modular shader system reusable across hero and project mini-scenes',
    ],
  },
  'art-spectrum': {
    number: '02',
    title: 'CHROMATIC MATTER',
    category: 'ART DIRECTION / VISUAL SYSTEM',
    year: '2026',
    className: 'art-spectrum',
    note: 'A spectral identity built around the behaviour of light.',
    description: 'A visual identity system derived from the physics of light dispersion. The central icosahedron acts as a prism, refracting its environment into spectral components. Concentric rings represent wavelength separation, while the particle field visualizes photon scattering. The system is generative—every view is unique, driven by time and perspective.',
    process: [
      'Icosahedron geometry with high subdivision for smooth curvature',
      'Multi-layered material: chrome base with iridescence, spectral dispersion rings using HSL color space',
      'Central core with pulsing scale and opacity for energy visualization',
      'Procedural particle field with HSL-based color distribution across 360° hue range',
      'Synchronized rotation system with phase offsets for complex motion',
    ],
    tools: ['Three.js r181', 'GLSL 300 ES', 'GSAP 3.14', 'TypeScript', 'Vite 7'],
    outcomes: [
      'Cohesive visual language derived from physical principles rather than aesthetic preference',
      'Scalable system—rings, particles, and core can be independently controlled',
      'Performance-optimized with instanced rendering patterns',
    ],
  },
  'art-after': {
    number: '03',
    title: 'AFTERIMAGE',
    category: 'MOTION / DIGITAL EXPERIMENT',
    year: '2026',
    className: 'art-after',
    note: 'An exploration of movement, memory and metallic surfaces.',
    description: 'An investigation into persistence of vision and temporal layering. Three ribbon structures trace the same path with temporal offsets, creating an afterimage effect—visual memory rendered in chrome. The piece asks: what remains when motion stops? The ribbons fade at different rates, their opacity pulsing independently, suggesting memory\'s selective retention.',
    process: [
      'CatmullRomCurve3 splines for organic, controllable ribbon paths',
      'TubeGeometry with varying resolution for primary/secondary/tertiary trails',
      'Layered material system: custom chrome shader for primary, MeshPhysicalMaterial with clearcoat for trails',
      'Edge particles distributed along primary curve using Frenet frame cross products',
      'Independent opacity animation per layer for temporal depth',
    ],
    tools: ['Three.js r181', 'GLSL 300 ES', 'GSAP 3.14', 'TypeScript', 'Vite 7'],
    outcomes: [
      'Poetic visualization of temporal decay and visual memory',
      'Performant tube geometry with fixed topology—no per-frame reconstruction',
      'Extensible to audio-reactive or scroll-driven temporal control',
    ],
  },
};

interface ProjectDetailProps {
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ProjectDetail({ projectId, isOpen, onClose }: ProjectDetailProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.4, ease: 'power2.out' }
      );
      gsap.fromTo(
        contentRef.current,
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', delay: 0.1 }
      );
    });

    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      ctx.revert();
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const detail = projectDetails[projectId];
  if (!detail) return null;

  const modalContent = (
    <div
      className="project-detail-overlay"
      ref={overlayRef}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-title"
    >
      <div className="project-detail-container" ref={contentRef} onClick={(e) => e.stopPropagation()}>
        <button className="detail-close" onClick={onClose} aria-label="Close project detail">
          <span>✕</span>
        </button>

        <div className="detail-header">
          <div className="detail-meta">
            <span className="detail-number">K—{detail.number}</span>
            <span className="detail-category">{detail.category}</span>
            <span className="detail-year">{detail.year}</span>
          </div>
          <h2 id="detail-title" className="detail-title">
            {detail.title}
            <em>.</em>
          </h2>
          <p className="detail-note">{detail.note}</p>
        </div>

        <div className="detail-body">
          <section className="detail-section">
            <h3>CONCEPT</h3>
            <p>{detail.description}</p>
          </section>

          <section className="detail-section">
            <h3>PROCESS</h3>
            <ul className="detail-list">
              {detail.process.map((step, i) => (
                <li key={i}><span>{String(i + 1).padStart(2, '0')}</span>{step}</li>
              ))}
            </ul>
          </section>

          <div className="detail-grid">
            <section className="detail-section">
              <h3>TOOLS</h3>
              <ul className="detail-tags">
                {detail.tools.map((tool, i) => (
                  <li key={i}>{tool}</li>
                ))}
              </ul>
            </section>

            <section className="detail-section">
              <h3>OUTCOMES</h3>
              <ul className="detail-list">
                {detail.outcomes.map((outcome, i) => (
                  <li key={i}><span>{String(i + 1).padStart(2, '0')}</span>{outcome}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <div className="detail-footer">
          <span className="detail-tagline">KRONOS® — DIGITAL WORLDS, REDEFINED</span>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}