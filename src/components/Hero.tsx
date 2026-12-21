import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown, Sparkles } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import SideRays from './SideRays';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Hero() {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const titleLine1Ref = useRef<HTMLDivElement>(null);
  const titleLine2Ref = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const plateRightRef = useRef<HTMLDivElement>(null);
  const plateLeftRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    // Subtle, calm entrance across viewports (respects reduced motion)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      introTl
        .fromTo(
          subtitleRef.current,
          { opacity: 0, y: -8 },
          { opacity: 1, y: 0, duration: 0.65, delay: 0.15, clearProps: 'transform' }
        )
        .fromTo(
          [titleLine1Ref.current, titleLine2Ref.current],
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.85, stagger: 0.1, clearProps: 'transform' },
          '-=0.45'
        )
        .fromTo(
          [plateLeftRef.current, plateRightRef.current],
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.85, stagger: 0.12, clearProps: 'transform' },
          '-=0.55'
        )
        .fromTo(
          scrollIndicatorRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.55 },
          '-=0.35'
        );

      if (scrollIndicatorRef.current) {
        const bounceEl = scrollIndicatorRef.current.querySelector('.chevron-bounce');
        if (bounceEl) {
          gsap.to(bounceEl, {
            y: 4,
            repeat: -1,
            yoyo: true,
            duration: 1.2,
            ease: 'sine.inOut',
          });
        }
      }
    });

    // Smooth scroll-scrubbed parallax strictly on desktop (prevents mobile touch-scroll rubber-banding)
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      if (contentRef.current) {
        gsap.to(contentRef.current, {
          yPercent: -10,
          opacity: 0.88,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '85% top',
            scrub: 0.5,
          },
        });
      }

      if (plateRightRef.current) {
        gsap.to(plateRightRef.current, {
          yPercent: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        });
      }

      if (plateLeftRef.current) {
        gsap.to(plateLeftRef.current, {
          yPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        });
      }

      if (scrollIndicatorRef.current) {
        gsap.to(scrollIndicatorRef.current, {
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '18% top',
            scrub: true,
          },
        });
      }
    });

    return () => mm.revert();
  }, []);

  return (
    <section 
      ref={sectionRef} 
      className="hero-section relative min-h-[64svh] sm:min-h-[78svh] md:min-h-[92svh] lg:min-h-[100svh] flex flex-col justify-between items-center gap-8 sm:gap-10 md:gap-0 overflow-clip pt-[calc(env(safe-area-inset-top)+4.5rem)] sm:pt-[calc(env(safe-area-inset-top)+5.25rem)] pb-[max(env(safe-area-inset-bottom),1.75rem)] sm:pb-10 lg:pb-12 pl-[max(env(safe-area-inset-left),0.875rem)] pr-[max(env(safe-area-inset-right),0.875rem)] sm:px-6 lg:px-12 select-none"
    >
      {/* 1. Cinematic Deep Burgundy Mauve Atmosphere (#5E3F47) */}
      <div 
        className="absolute inset-0 pointer-events-none select-none z-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, rgba(125, 82, 93, 0.45) 0%, rgba(94, 63, 71, 0.85) 50%, rgba(65, 40, 48, 0.98) 100%)'
        }}
        aria-hidden="true"
      />
      
      {/* Subtle Luminous Sage & Ambient Sheens */}
      <div 
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(184, 197, 168, 0.09) 0%, transparent 65%), radial-gradient(circle at 20% 80%, rgba(184, 197, 168, 0.07) 0%, transparent 60%)'
        }}
        aria-hidden="true"
      />

      {/* 2. Unified Atmospheric Green Corner Light Emitter & WebGL Rays (#5D6E4D) */}
      <div 
        className="absolute -top-16 -right-16 w-80 sm:w-[540px] h-80 sm:h-[540px] rounded-full pointer-events-none z-0"
        style={{
          background: 'radial-gradient(circle at center, rgba(184, 197, 168, 0.36) 0%, rgba(93, 110, 77, 0.22) 35%, rgba(50, 65, 40, 0.08) 60%, transparent 78%)',
          opacity: 0.9,
        }}
        aria-hidden="true"
      />

      {/* Volumetric Atmospheric WebGL Rays in #5D6E4D */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-85 mix-blend-screen">
        <SideRays
          speed={0.8}
          rayColor1="#5D6E4D"
          rayColor2="#3E4E32"
          intensity={1.35}
          spread={2.4}
          origin="top-right"
          tilt={-16}
          saturation={1.1}
          blend={0.7}
          falloff={1.4}
          opacity={0.8}
        />
      </div>

      {/* 3. Transparent Botanical Illustrations Interleaved with Typography (Explicit dimensions prevent CLS) */}
      <div 
        ref={plateRightRef}
        className="hero-sculpture absolute -right-14 -top-4 sm:-right-10 sm:top-8 md:-right-4 md:top-16 lg:right-8 lg:top-20 z-10 pointer-events-none w-[220px] sm:w-[290px] md:w-[350px] lg:w-[420px] will-change-transform"
      >
        <img 
          src="/assets/aistudio/flor2_ad370165.webp" 
          alt={t("Ilustración botánica floral en tonos burdeos", "Burgundy botanical floral illustration")} 
          width={736}
          height={736}
          decoding="async"
          fetchPriority="high"
          className="w-full h-auto object-contain opacity-[0.26] sm:opacity-[0.34] md:opacity-[0.42] lg:opacity-[0.48] filter drop-shadow-[0_14px_28px_rgba(24,8,14,0.35)] contrast-105 pointer-events-none border-0 transition-opacity duration-300"
        />
      </div>

      <div 
        ref={plateLeftRef}
        className="hero-sculpture absolute -left-14 -bottom-6 sm:-left-10 sm:bottom-2 md:-left-4 md:bottom-10 lg:left-8 lg:bottom-16 z-10 pointer-events-none w-[210px] sm:w-[275px] md:w-[330px] lg:w-[395px] will-change-transform"
      >
        <img 
          src="/assets/aistudio/flor1_a575eadb.webp" 
          alt={t("Rama floral botánica en acuarela burdeos", "Burgundy watercolor botanical flower branch")} 
          width={736}
          height={736}
          decoding="async"
          fetchPriority="high"
          className="w-full h-auto object-contain opacity-[0.26] sm:opacity-[0.34] md:opacity-[0.42] lg:opacity-[0.48] filter drop-shadow-[0_14px_28px_rgba(24,8,14,0.35)] contrast-105 pointer-events-none border-0 transition-opacity duration-300"
        />
      </div>

      {/* 4. Top Editorial Kicker & Exhibition Coordinates */}
      <div 
        ref={subtitleRef}
        className="hero-kicker relative z-20 w-full max-w-[1440px] flex flex-col sm:flex-row items-center justify-between gap-1 sm:gap-3 text-[10px] sm:text-xs font-sans uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#faf7f2] border-b border-white/20 pb-2 sm:pb-3 text-center sm:text-left font-semibold"
      >
        <div className="flex items-center gap-2">
          <Sparkles size={13} className="text-[#B8C5A8] shrink-0" aria-hidden="true" />
          <span className="font-bold text-[#faf7f2]">{t("CONCEPT ART & ENTORNO", "CONCEPT ART & ENVIRONMENT")}</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[10px] sm:text-[11px] text-[#eedbe1] font-medium">
          <span>{t("MADRID · REMOTO", "MADRID · REMOTE")}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#B8C5A8] shrink-0" aria-hidden="true" />
          <span>{t("ILUMINACIÓN CINEMATOGRÁFICA", "CINEMATIC LIGHTING")}</span>
        </div>
      </div>

      {/* 5. MASSIVE BOLD ARCHITECTURAL TYPOGRAPHY: Fluid across 320px to ultrawide */}
      <div 
        ref={contentRef}
        className="relative z-20 w-full max-w-[1440px] my-auto flex flex-col items-center justify-center text-center pointer-events-none px-1 sm:px-2"
      >
        <h1 className="sr-only">
          {t("Marina Martín — Arte Conceptual, Iluminación y Claroscuro", "Marina Martín — Concept Art, Lighting & Chiaroscuro")}
        </h1>

        {/* Line 1: First Name */}
        <div 
          ref={titleLine1Ref}
          aria-hidden="true"
          className="text-fluid-hero font-serif font-extrabold tracking-tight uppercase text-[#faf7f2] drop-shadow-[0_12px_35px_rgba(0,0,0,0.6)] transform will-change-transform select-none"
        >
          MARINA
        </div>

        {/* Central Intersecting Editorial Ribbon */}
        <div className="hero-ribbon my-2 sm:my-1 lg:my-[-0.85rem] z-30 px-3.5 py-1.5 sm:px-6 sm:py-2 rounded-xl backdrop-blur-2xl bg-[#5b6c4b]/95 text-[#faf7f2] border border-[#7e946a] max-w-[92vw] sm:max-w-xl text-[clamp(0.68rem,1.8vw,0.92rem)] font-serif italic tracking-[0.1em] sm:tracking-[0.14em] shadow-[0_15px_35px_rgba(0,0,0,0.4),inset_0_1.5px_1px_rgba(255,255,255,0.4)] font-semibold">
          {t("«Arte Conceptual · Iluminación & Claroscuro»", "«Concept Art · Lighting & Chiaroscuro»")}
        </div>

        {/* Line 2: Surname */}
        <div 
          ref={titleLine2Ref}
          aria-hidden="true"
          className="text-fluid-hero font-serif font-extrabold tracking-tight uppercase text-[#faf7f2] drop-shadow-[0_12px_35px_rgba(0,0,0,0.6)] transform will-change-transform select-none"
        >
          MARTÍN
        </div>
      </div>

      {/* 6. Scroll Indicator with Safe Bottom Spacing */}
      <div
        ref={scrollIndicatorRef}
        className="hero-scroll-cue mt-0 sm:mt-4 lg:mt-6 pb-0 flex flex-col items-center gap-1 text-[#faf7f2] will-change-transform pointer-events-none font-semibold"
        aria-hidden="true"
      >
        <span className="text-[10px] uppercase tracking-[0.26em] font-sans font-bold text-[#B8C5A8]">{t("DESPLAZAR", "SCROLL")}</span>
        <div className="chevron-bounce">
          <ChevronDown size={18} className="text-[#B8C5A8]" />
        </div>
      </div>
    </section>
  );
}
