import { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BookOpen, Sparkles, Layers } from 'lucide-react';
import { galleryItems, Project, GalleryCategoryId, projectMatchesCategory } from '../data';
import { useLanguage } from '../LanguageContext';
import SketchbookCoverCard from './SketchbookCoverCard';
import ProjectDetail from './ProjectDetail';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Gallery() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [originRect, setOriginRect] = useState<DOMRect | null>(null);
  const [activeCategory, setActiveCategory] = useState<GalleryCategoryId>('all');
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const redLineRef = useRef<HTMLDivElement>(null);
  const descRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 95%',
          toggleActions: 'play none none none',
        },
      });

      tl.fromTo(
        headerRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform' }
      )
      .fromTo(
        redLineRef.current,
        { opacity: 0.4, scaleX: 0.7 },
        { opacity: 1, scaleX: 1, duration: 0.45, ease: 'power3.out', clearProps: 'transform' },
        '-=0.35'
      )
      .fromTo(
        descRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', clearProps: 'transform' },
        '-=0.35'
      )
      .fromTo(
        filterRef.current,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform' },
        '-=0.3'
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const categories = useMemo<{ id: GalleryCategoryId; labelEs: string; labelEn: string }[]>(() => [
    { id: 'all', labelEs: 'Todos', labelEn: 'All' },
    { id: 'environment', labelEs: 'Entornos', labelEn: 'Environments' },
    { id: 'character', labelEs: 'Personajes', labelEn: 'Characters' },
    { id: 'props', labelEs: 'Props', labelEn: 'Props' },
    { id: 'zenith', labelEs: 'Proyecto Zenith', labelEn: 'Project Zenith' },
  ], []);

  const filteredItems = useMemo(() => {
    return galleryItems.filter((item) => projectMatchesCategory(item, activeCategory));
  }, [activeCategory]);

  return (
    <section 
      ref={sectionRef} 
      id="portfolio" 
      className="section-fluid overflow-x-clip relative z-10"
    >
      <div className="container-fluid">
        {/* Section Header: Galería de Proyectos */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 sm:mb-10 md:mb-12 gap-6">
          <div ref={headerRef} className="will-change-transform">
            <div className="flex items-center gap-2 mb-3 text-xs font-sans uppercase tracking-[0.2em] text-[#B8C5A8] font-bold">
              <BookOpen size={14} className="shrink-0" aria-hidden="true" />
              <span>{t("Archivo de Cuadernos & Estudios", "Sketchbook Archive & Studies")}</span>
            </div>
            <h2 className="text-fluid-h2 font-serif font-bold italic text-[#faf7f2] text-balance">
              {t("Galería de", "Project")}<br/>
              <span className="text-[#B8C5A8]">{t("Proyectos", "Gallery")}</span>
            </h2>
            <div 
              ref={redLineRef}
              className="w-24 h-1.5 bg-[#B8C5A8] mt-4 origin-left will-change-transform rounded-full"
            />
          </div>

          <div ref={descRef} className="max-w-md space-y-3 will-change-transform">
            <p className="text-[#eedbe1] text-sm md:text-base font-body font-normal leading-relaxed">
              {t(
                <>Colección de <strong className="text-white font-semibold">cuadernos de bocetos encuadernados</strong>. Haz clic en cualquier portada para abrir el <strong className="text-white font-semibold">cuaderno interactivo en 3D</strong> y explorar su <strong className="text-white font-semibold">proceso de creación</strong>.</>,
                <>Collection of <strong className="text-white font-semibold">bound sketchbooks</strong>. Click on any cover to open the <strong className="text-white font-semibold">interactive 3D book</strong> and explore its <strong className="text-white font-semibold">creative development process</strong>.</>
              )}
            </p>
            <div className="flex items-center gap-2 text-xs font-sans tabular-nums text-[#eedbe1]">
              <Sparkles size={13} className="text-[#B8C5A8] shrink-0" aria-hidden="true" />
              <span>
                {t("Total en archivo:", "Archive total:")} <strong className="text-[#B8C5A8] font-bold">{galleryItems.length} {t("volúmenes", "volumes")}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs: Horizontal snap-scroll on narrow mobile, wrapping on sm+ */}
        <div 
          ref={filterRef}
          className="mb-8 sm:mb-10 snap-scroll-x flex flex-nowrap sm:flex-wrap items-center gap-2 sm:gap-2.5 pb-3 border-b border-white/15 will-change-transform"
          role="tablist"
          aria-label={t("Filtro de categorías de la galería", "Gallery categories filter")}
        >
          <div className="items-center gap-1.5 text-xs font-sans uppercase tracking-[0.16em] text-[#B8C5A8] mr-1 hidden sm:flex font-bold shrink-0">
            <Layers size={14} className="text-[#B8C5A8]" aria-hidden="true" />
            <span>{t("Filtrar:", "Filter:")}</span>
          </div>

          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat.id)}
                className={`relative px-4 min-h-[44px] rounded-full text-xs font-sans font-semibold uppercase tracking-[0.08em] transition-colors duration-200 cursor-pointer shrink-0 snap-start whitespace-nowrap touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] ${
                  isActive
                    ? 'text-[#faf7f2] font-bold'
                    : 'text-[#faf7f2]/92 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15'
                }`}
              >
                {/* Active Pill Layout Indicator Animation */}
                {isActive && (
                  <motion.span
                    layoutId="active-gallery-pill"
                    className="absolute inset-0 rounded-full bg-[#5b6c4b] border border-[#B8C5A8]/70 shadow-md z-0"
                    transition={{ type: 'spring', stiffness: 420, damping: 36, mass: 0.8 }}
                  />
                )}
                <span className="relative z-10">{t(cat.labelEs, cat.labelEn)}</span>
              </button>
            );
          })}

          <div className="ml-auto text-xs font-sans tabular-nums text-[#eedbe1] hidden md:block shrink-0 pl-2">
            {t("Mostrando", "Showing")} <strong className="text-[#B8C5A8]">{filteredItems.length}</strong> / {galleryItems.length}
          </div>
        </div>

        {/* Sketchbook Covers Grid - Smooth Crossfade & Gentle Stagger */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={`grid gap-6 sm:gap-7 lg:gap-8 min-h-[340px] ${
              filteredItems.length === 1
                ? 'grid-cols-1 max-w-[380px] mx-auto'
                : filteredItems.length === 2
                  ? 'grid-cols-1 sm:grid-cols-2 max-w-[820px] mx-auto'
                  : filteredItems.length === 3
                    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                    : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'
            }`}
          >
            {filteredItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(index, 3) * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="w-full max-w-[390px] mx-auto will-change-transform"
              >
                <SketchbookCoverCard
                  project={item}
                  index={index}
                  activeCategory={activeCategory}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setOriginRect(rect);
                    setSelectedProject(item);
                  }}
                />
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Full-Screen Immersive Sketchbook Studio Modal */}
      <AnimatePresence>
        {selectedProject && (
          <ProjectDetail 
            project={selectedProject}
            originRect={originRect}
            initialCategory={activeCategory}
            onClose={() => {
              setSelectedProject(null);
              setOriginRect(null);
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
