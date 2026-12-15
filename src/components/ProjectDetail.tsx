import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, BookOpen } from 'lucide-react';
import {
  Project,
  GalleryCategoryId,
  getSketchbookArtworkPages,
  findInitialPageIndexForCategory,
  getProjectCoverForCategory,
} from '../data';
import { useLanguage } from '../LanguageContext';
import Sketchbook from './Sketchbook';
import ArtworkZoomModal from './ArtworkZoomModal';
import { preloadImages, getOptimizedImageUrl } from '../utils/imageOptimizer';
import { useFocusTrap } from '../utils/useFocusTrap';

interface ProjectDetailProps {
  project: Project;
  originRect?: DOMRect | null;
  initialCategory?: GalleryCategoryId;
  onClose: () => void;
}

export default function ProjectDetail({
  project,
  initialCategory = 'all',
  onClose,
}: ProjectDetailProps) {
  const { lang, t } = useLanguage();
  const localizedVol = lang === 'en' ? project.sketchbookVol.replace(/\bLIBRO\b/gi, 'BOOK') : project.sketchbookVol;
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // WCAG focus trap: active while sketchbook dialog is open and yields when nested zoom lightbox is open
  useFocusTrap(containerRef, !zoomedImage);

  const jumpedSectionLabel = (() => {
    if (initialCategory === 'all') return null;
    const pages = getSketchbookArtworkPages(project);
    const idx = findInitialPageIndexForCategory(project, initialCategory);
    const page = pages[idx];
    if (!page) return null;
    return t(page.sectionHeaderEs, page.sectionHeaderEn);
  })();

  // Preload project images immediately so page flips and views are instant
  useEffect(() => {
    const activeCover = getProjectCoverForCategory(project, initialCategory);
    const artworkUrls = getSketchbookArtworkPages(project)
      .map((p) => p.imageUrl)
      .filter(Boolean);
    const uniqueRawUrls = Array.from(
      new Set([activeCover.imageUrl, project.imageUrl, ...artworkUrls, ...project.processImages.map((p) => p.url)].filter(Boolean))
    );
    const urlsToPreload = uniqueRawUrls.map((url) => getOptimizedImageUrl(url, 1100, 82));
    preloadImages(urlsToPreload, 2500);
  }, [project, initialCategory]);

  // Safe Lenis & scroll freeze handler
  useEffect(() => {
    const w = window as any;
    if (w.lenis) {
      w.lenis.stop();
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      if (w.lenis) {
        w.lenis.start();
      }
      document.body.style.overflow = prevOverflow || 'unset';
    };
  }, []);

  // Keyboard navigation & Esc to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomedImage) {
          setZoomedImage(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoomedImage, onClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // If zoomed image lightbox is active, let it handle its own state
    if (zoomedImage) return;

    const target = e.target as HTMLElement;
    // Don't close if clicking inside the 3D book itself, the top header, or an interactive control
    if (
      target.closest('.book-container') ||
      target.closest('header') ||
      target.closest('.interactive-control') ||
      target.closest('[role="button"]')
    ) {
      return;
    }

    // Clicked outside the sketchbook: close popup
    onClose();
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <motion.div
      ref={containerRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`${t("Cuaderno de estudio 3D", "3D studio sketchbook")}: ${t(project.titleEs, project.titleEn)}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="fixed inset-0 h-[100dvh] z-[90] overflow-hidden select-none bg-[#090b0a]/97 text-bone flex flex-col justify-between cursor-pointer"
      data-lenis-prevent="true"
      onClick={handleBackdropClick}
    >
      {/* Studio Desk Atmospheric Glow */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${project.accentColor}22 0%, rgba(10,12,11,0.95) 75%)`
        }}
      />

      {/* Subtle Studio Desk Texture */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-10 mix-blend-overlay"
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, #000 0px, #000 2px, #1a1e1b 2px, #1a1e1b 4px)`
        }}
      />

      {/* Top Header Toolbar */}
      <header 
        className="modal-header-compact relative z-40 w-full pl-[max(env(safe-area-inset-left),1rem)] pr-[max(env(safe-area-inset-right),1rem)] sm:px-6 md:px-8 py-2.5 pt-[max(env(safe-area-inset-top),0.65rem)] flex items-center justify-between gap-2 border-b border-white/10 bg-black/75 backdrop-blur-md cursor-default shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Volver Button - Min 44x44px Touch Target for WCAG AAA */}
        <button 
          type="button"
          onClick={() => onClose()}
          className="min-h-[44px] min-w-[44px] flex items-center gap-2 sm:gap-3 bg-transparent cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vampire-red focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded-lg px-1.5 sm:px-2 touch-manipulation shrink-0"
          aria-label={t("Cerrar y volver a la galería", "Close and return to gallery")}
          title={t("Cerrar y volver a la galería (Esc)", "Close and return to gallery (Esc)")}
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 relative flex items-center justify-center shrink-0">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md border border-vampire-red/30 rotate-45 organic-diamond transition-all duration-300 group-hover:bg-vampire-red group-hover:border-vampire-red group-hover:shadow-[0_0_15px_rgba(184,197,168,0.6)]" />
            <ArrowLeft size={16} className="text-vampire-red relative z-10 group-hover:text-black group-hover:-translate-x-1 transition-all duration-300" />
          </div>
          <span className="text-bone uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[11px] sm:text-xs font-sans font-bold group-hover:text-vampire-red transition-colors">
            {t('Volver', 'Back')}
          </span>
        </button>

        {/* Center: Title & Volume */}
        <div className="flex flex-col items-center text-center min-w-0 flex-1 px-1">
          <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-[clamp(9px,1.8vw,11px)] uppercase font-mono tracking-[0.14em] sm:tracking-[0.2em] text-bone-muted font-semibold leading-tight">
            <BookOpen size={12} style={{ color: project.accentColor }} className="shrink-0" aria-hidden="true" />
            <span>{localizedVol}</span>
            {jumpedSectionLabel && (
              <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#5b6c4b]/35 border border-[#B8C5A8]/40 text-[#B8C5A8] text-[9px] font-sans font-semibold tracking-wider">
                ↳ {jumpedSectionLabel}
              </span>
            )}
          </div>
          <h2 className="text-[clamp(0.78rem,2vw,1.05rem)] font-serif italic font-bold text-bone leading-tight text-balance">
            {t(project.titleEs, project.titleEn)}
          </h2>
        </div>

        {/* Right: Spacer to maintain balance so VOLVER is the exclusive button */}
        <div className="w-12 sm:w-24 hidden sm:block shrink-0" aria-hidden="true" />
      </header>

      {/* Main Studio Stage with the 3D Sketchbook Preview Style */}
      <main 
        className="relative z-30 flex-1 min-h-0 flex flex-col items-center justify-center pl-[max(env(safe-area-inset-left),0.5rem)] pr-[max(env(safe-area-inset-right),0.5rem)] sm:px-4 md:px-6 py-1 sm:py-2 w-full max-w-[1520px] mx-auto overflow-visible cursor-pointer"
      >
        <Sketchbook 
          project={project}
          autoOpenSpread={true}
          initialCategory={initialCategory}
          isDetail={true}
          isZoomOpen={Boolean(zoomedImage)}
          onOpenZoom={(url) => setZoomedImage(url)}
          className="w-full h-full cursor-default"
        />
      </main>

      {/* High-Resolution Interactive Artwork Zoom Lightbox Modal */}
      <AnimatePresence>
        {zoomedImage && (
          <ArtworkZoomModal
            imageUrl={zoomedImage}
            titleEs={project.titleEs}
            titleEn={project.titleEn}
            sketchbookVol={localizedVol}
            accentColor={project.accentColor}
            onClose={() => setZoomedImage(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>,
    document.body
  );
}
