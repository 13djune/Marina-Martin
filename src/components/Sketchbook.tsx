import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Check,
} from 'lucide-react';
import {
  Project,
  Hotspot,
  SketchbookPageData,
  GalleryCategoryId,
  getSketchbookPages,
  getSketchbookArtworkPages,
  findInitialPageIndexForCategory,
  getProjectCoverForCategory,
} from '../data';
import { useLanguage } from '../LanguageContext';
import { soundManager } from '../utils/audio';
import ProgressiveImage from './ui/ProgressiveImage';
import gsap from 'gsap';
import SketchbookTextureOverlay, { PaperTextureType } from './SketchbookTextureOverlay';

interface SketchbookProps {
  project: Project;
  onOpenDetail?: () => void;
  onOpenZoom?: (url: string) => void;
  className?: string;
  autoOpenSpread?: boolean;
  isDetail?: boolean;
  initialCategory?: GalleryCategoryId;
}

interface ActiveHotspotState {
  pageKey: string;
  hotspot: Hotspot;
}

type InteriorPage =
  | {
      kind: 'artwork';
      page: SketchbookPageData;
      index: number;
      isFinalPlate: boolean;
      showPalette: boolean;
    }
  | { kind: 'process-notes' }
  | { kind: 'project-sheet' };

const PAPER_TEXTURES: PaperTextureType[] = [
  'botanical',
  'rag',
  'laid',
  'watercolor',
  'vellum',
  'woven',
  'parchment',
];

const PaperTextureOverlay: React.FC<{
  type?: PaperTextureType;
  seed?: number;
  opacity?: number;
}> = ({ type = 'rag', seed = 1, opacity }) => (
  <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-[4]" aria-hidden="true">
    <SketchbookTextureOverlay type={type} seed={seed} opacity={opacity} />
  </div>
);

interface ArtworkPlateProps {
  pageKey: string;
  imageUrl: string;
  alt: string;
  hotspots?: Hotspot[];
  activeHotspot: ActiveHotspotState | null;
  onSelectHotspot: (state: ActiveHotspotState | null) => void;
  onZoom: (url: string) => void;
  rounded?: boolean;
  widthParam?: number;
  priority?: boolean;
  t: (es: string, en: string) => string;
}

const ArtworkPlate: React.FC<ArtworkPlateProps> = React.memo(({
  pageKey,
  imageUrl,
  alt,
  hotspots = [],
  activeHotspot,
  onSelectHotspot,
  onZoom,
  rounded = false,
  widthParam = 1100,
  priority = false,
  t,
}) => {
  const currentHotspot = activeHotspot?.pageKey === pageKey ? activeHotspot.hotspot : null;

  const handleOpenZoom = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    onZoom(imageUrl);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleOpenZoom}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleOpenZoom(e);
        }
      }}
      aria-label={`${t('Ampliar imagen:', 'Enlarge image:')} ${alt}`}
      title={t('Haz clic para ampliar la imagen', 'Click to enlarge image')}
      className={`no-flip relative flex-1 min-h-0 w-full overflow-hidden bg-[#fdfbf7] border border-[#2b2b2b]/15 shadow-xs group cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5b6c4b] ${
        rounded ? 'rounded-xl' : 'rounded-none'
      }`}
    >
      <ProgressiveImage
        src={imageUrl}
        alt={alt}
        widthParam={widthParam}
        priority={priority}
        className="w-full h-full object-contain p-1 sm:p-2 transition-transform duration-300 ease-out group-hover:scale-[1.015]"
        containerClassName="w-full h-full bg-[#fdfbf7]"
      />

      {/* Interactive technical hotspots (clicking opens note without triggering zoom) */}
      {hotspots.map((hs, i) => (
        <button
          key={i}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (currentHotspot === hs) {
              onSelectHotspot(null);
            } else {
              onSelectHotspot({ pageKey, hotspot: hs });
            }
          }}
          className="no-flip absolute w-9 h-9 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center cursor-pointer group/hs z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vampire-red"
          style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
          aria-label={`${t('Anotación técnica:', 'Technical note:')} ${t(hs.titleEs, hs.titleEn)}`}
        >
          <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full border border-[#B8C5A8] bg-black/80 text-[#B8C5A8] flex items-center justify-center text-[9px] sm:text-[10px] font-bold shadow-md group-hover/hs:scale-125 transition-transform">
            ✦
          </span>
        </button>
      ))}

      {/* Subtle icon-only expand affordance */}
      <button
        type="button"
        onClick={handleOpenZoom}
        className={`no-flip absolute bottom-2 right-2 w-8 h-8 sm:w-9 sm:h-9 bg-[#1c1917]/75 hover:bg-[#5b6c4b] text-[#faf7f2] hover:text-white flex items-center justify-center transition-all shadow-md border border-white/15 cursor-pointer z-10 ${
          rounded ? 'rounded-lg' : 'rounded-none'
        }`}
        aria-label={t('Ampliar imagen', 'Enlarge image')}
        title={t('Ampliar imagen', 'Enlarge image')}
      >
        <Maximize2 size={14} aria-hidden="true" />
      </button>

      {/* Compact Floating Hotspot Callout */}
      <AnimatePresence>
        {currentHotspot && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className={`no-flip absolute bottom-2 left-2 right-12 p-2.5 bg-black/92 backdrop-blur-md text-bone text-xs border border-[#B8C5A8]/40 shadow-xl z-20 cursor-default ${
              rounded ? 'rounded-lg' : 'rounded-none'
            }`}
            role="region"
            aria-label={t(currentHotspot.titleEs, currentHotspot.titleEn)}
          >
            <div className="flex items-center justify-between text-[#B8C5A8] font-bold mb-0.5 text-[11px]">
              <span className="truncate pr-2">✦ {t(currentHotspot.titleEs, currentHotspot.titleEn)}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectHotspot(null);
                }}
                className="w-5 h-5 flex items-center justify-center text-bone-muted hover:text-vampire-red cursor-pointer transition-colors shrink-0"
                aria-label={t('Cerrar nota', 'Close note')}
              >
                ✕
              </button>
            </div>
            <p className="font-serif italic text-bone text-[11px] leading-snug line-clamp-2">
              {t(currentHotspot.descriptionEs, currentHotspot.descriptionEn)}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

ArtworkPlate.displayName = 'ArtworkPlate';

export const Sketchbook: React.FC<SketchbookProps> = ({
  project,
  onOpenDetail,
  onOpenZoom,
  className = '',
  autoOpenSpread = false,
  isDetail = false,
  initialCategory = 'all' as GalleryCategoryId,
}) => {
  const { lang, t } = useLanguage();
  const formatVol = (vol: string) => (lang === 'en' ? vol.replace(/\bLIBRO\b/gi, 'BOOK') : vol);
  const formatPageNum = (num?: string, fallback?: string) => {
    const raw = num || fallback || '';
    return lang === 'en' ? raw.replace(/PÁG\./gi, 'P.') : raw;
  };
  const localizedVol = formatVol(project.sketchbookVol);
  const activeCover = useMemo(
    () => getProjectCoverForCategory(project, initialCategory),
    [project, initialCategory]
  );

  const pages = useMemo(() => getSketchbookPages(project), [project]);
  const artworkPages = useMemo(() => getSketchbookArtworkPages(project), [project]);

  const interiorPages = useMemo<InteriorPage[]>(() => {
    const list: InteriorPage[] = artworkPages.map((page, index) => ({
      kind: 'artwork',
      page,
      index,
      isFinalPlate: index === artworkPages.length - 1,
      showPalette:
        Boolean(page.palette && page.palette.length > 0) ||
        (!project.artworkPages && index === 1),
    }));

    if (artworkPages.length % 2 === 0) {
      list.push({ kind: 'process-notes' }, { kind: 'project-sheet' });
    } else {
      list.push({ kind: 'project-sheet' });
    }

    return list;
  }, [artworkPages, project.artworkPages]);

  // Every spread has 2 interior pages, plus front & back cover -> totalLeaves = interiorPages.length / 2 + 1
  const totalLeaves = interiorPages.length / 2 + 1;

  // Target section when opened from a specific multi-tag filter in the gallery
  const targetInteriorIndex = useMemo(
    () => findInitialPageIndexForCategory(project, initialCategory),
    [project, initialCategory]
  );
  const targetSpread = Math.min(Math.max(1, Math.floor(targetInteriorIndex / 2) + 1), totalLeaves - 1);
  const initialDesktopFlipped = autoOpenSpread && targetSpread > 1 ? targetSpread - 1 : 0;

  // State
  const [flippedCount, setFlippedCount] = useState<number>(initialDesktopFlipped);
  const [turningLeaf, setTurningLeaf] = useState<number | null>(null);
  const [turnDirection, setTurnDirection] = useState<'forward' | 'backward' | null>(null);
  const [activeHotspot, setActiveHotspot] = useState<ActiveHotspotState | null>(null);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768;
    }
    return false;
  });
  const [mobilePageIndex, setMobilePageIndex] = useState<number>(
    autoOpenSpread ? targetInteriorIndex + 1 : 0
  );
  const [mobileDirection, setMobileDirection] = useState<'forward' | 'backward'>('forward');

  const handleOpenZoom = useCallback(
    (url: string) => {
      if (onOpenZoom) {
        onOpenZoom(url);
      } else if (onOpenDetail) {
        onOpenDetail();
      }
    },
    [onOpenZoom, onOpenDetail]
  );

  // Mobile pages metadata (Cover + all interior pages + Back Cover)
  const mobilePages = useMemo(() => {
    const items = [
      { num: t('PORTADA', 'COVER'), titleEs: 'Portada del Cuaderno', titleEn: 'Front Cover' },
      ...interiorPages.map((entry, idx) => {
        const fallbackNum = `PÁG. ${String(idx + 1).padStart(2, '0')}`;
        if (entry.kind === 'artwork') {
          return {
            num: formatPageNum(entry.page.pageNumber, fallbackNum),
            titleEs: entry.page.isBlank ? 'Página en blanco' : entry.page.titleEs,
            titleEn: entry.page.isBlank ? 'Blank Page' : entry.page.titleEn,
          };
        }
        if (entry.kind === 'process-notes') {
          return {
            num: formatPageNum(fallbackNum),
            titleEs: 'Notas de Proceso',
            titleEn: 'Process Notes',
          };
        }
        return {
          num: formatPageNum(fallbackNum),
          titleEs: 'Ficha de Proyecto',
          titleEn: 'Project Sheet',
        };
      }),
      { num: t('FINAL', 'END'), titleEs: 'Contraportada de Estudio', titleEn: 'Studio Back Cover' },
    ];
    return items;
  }, [interiorPages, lang]);

  const maxMobileIndex = mobilePages.length - 1;

  // Mobile page handlers
  const nextMobilePage = () => {
    if (mobilePageIndex < maxMobileIndex) {
      soundManager.playPageTurn();
      setMobileDirection('forward');
      setMobilePageIndex((prev) => prev + 1);
      setActiveHotspot(null);
    }
  };

  const prevMobilePage = () => {
    if (mobilePageIndex > 0) {
      soundManager.playPageTurn();
      setMobileDirection('backward');
      setMobilePageIndex((prev) => prev - 1);
      setActiveHotspot(null);
    }
  };

  const goToMobilePage = (idx: number) => {
    if (idx !== mobilePageIndex && idx >= 0 && idx <= maxMobileIndex) {
      soundManager.playPageTurn();
      setMobileDirection(idx > mobilePageIndex ? 'forward' : 'backward');
      setMobilePageIndex(idx);
      setActiveHotspot(null);
    }
  };

  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const isTurningRef = useRef<boolean>(false);
  const hasAutoOpenedRef = useRef<boolean>(false);

  useEffect(() => {
    const parallaxEl = parallaxRef.current;
    if (parallaxEl) {
      gsap.set(parallaxEl, {
        transformPerspective: 1800,
        transformStyle: 'preserve-3d',
        rotationX: 0,
        rotationY: 0,
        rotation: 0,
        x: 0,
        y: 0,
        z: 0,
      });
    }
  }, []);

  const mobileFlipVariants = {
    enter: (direction: 'forward' | 'backward') => ({
      x: direction === 'forward' ? '35%' : '-35%',
      opacity: 0,
      scale: 0.97,
    }),
    center: {
      x: '0%',
      opacity: 1,
      scale: 1,
      transition: {
        x: { type: 'spring' as const, stiffness: 320, damping: 32 },
        opacity: { duration: 0.25 },
        scale: { duration: 0.28, ease: [0.16, 1, 0.3, 1] as const },
      },
    },
    exit: (direction: 'forward' | 'backward') => ({
      x: direction === 'forward' ? '-35%' : '35%',
      opacity: 0,
      scale: 0.97,
      transition: {
        x: { type: 'spring' as const, stiffness: 320, damping: 32 },
        opacity: { duration: 0.18 },
        scale: { duration: 0.2 },
      },
    }),
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    hasAutoOpenedRef.current = false;
    setFlippedCount(initialDesktopFlipped);
    setMobilePageIndex(autoOpenSpread ? targetInteriorIndex + 1 : 0);
    setTurningLeaf(null);
    setTurnDirection(null);
    isTurningRef.current = false;
    setActiveHotspot(null);
  }, [project, autoOpenSpread, initialDesktopFlipped, targetInteriorIndex]);

  const FLIP_DURATION = 0.72;
  const FLIP_EASE = [0.37, 0, 0.21, 1] as const;

  const turnRight = useCallback(() => {
    if (isTurningRef.current || flippedCount >= totalLeaves) return;
    isTurningRef.current = true;
    const leafToFlip = totalLeaves - 1 - flippedCount;
    setTurnDirection('forward');
    setTurningLeaf(leafToFlip);
    setFlippedCount((prev) => prev + 1);
    soundManager.playPageTurn();
    setTimeout(() => {
      setTurningLeaf(null);
      setTurnDirection(null);
      isTurningRef.current = false;
    }, 760);
    setActiveHotspot(null);
  }, [flippedCount, totalLeaves]);

  const turnLeft = useCallback(() => {
    if (isTurningRef.current || flippedCount <= 0) return;
    isTurningRef.current = true;
    const leafToUnflip = totalLeaves - flippedCount;
    setTurnDirection('backward');
    setTurningLeaf(leafToUnflip);
    setFlippedCount((prev) => prev - 1);
    soundManager.playPageTurn();
    setTimeout(() => {
      setTurningLeaf(null);
      setTurnDirection(null);
      isTurningRef.current = false;
    }, 760);
    setActiveHotspot(null);
  }, [flippedCount, totalLeaves]);

  useEffect(() => {
    if (autoOpenSpread && !hasAutoOpenedRef.current && flippedCount === initialDesktopFlipped) {
      hasAutoOpenedRef.current = true;
      const delay = targetSpread > 1 ? 280 : 420;
      const timer = setTimeout(() => {
        turnRight();
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [autoOpenSpread, flippedCount, initialDesktopFlipped, targetSpread, turnRight]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') turnRight();
      if (e.key === 'ArrowLeft') turnLeft();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [turnRight, turnLeft]);

  const handleCopyHex = (hex: string) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 2000);
    }
  };

  const isCoverClosed = flippedCount === 0;
  const isBackClosed = flippedCount === totalLeaves;

  const getInteriorLabel = (entry: InteriorPage | undefined, idx: number) => {
    if (!entry) return '';
    if (entry.kind === 'artwork') {
      const label = entry.page.isBlank
        ? t('Página en blanco', 'Blank page')
        : t(entry.page.titleEs, entry.page.titleEn);
      return `${formatPageNum(entry.page.pageNumber, `PÁG. ${idx + 1}`)}: ${label}`;
    }
    if (entry.kind === 'process-notes') {
      return t('Notas de Proceso', 'Process Notes');
    }
    return t('Ficha de Proyecto', 'Project Sheet');
  };

  const getSpreadAnnouncement = () => {
    if (flippedCount === 0) {
      return `${t('Portada cerrada de', 'Front cover closed of')} ${t(project.titleEs, project.titleEn)}`;
    }
    if (flippedCount === totalLeaves) {
      return t('Contraportada cerrada', 'Back cover closed');
    }
    const leftIdx = (flippedCount - 1) * 2;
    const rightIdx = leftIdx + 1;
    return `${getInteriorLabel(interiorPages[leftIdx], leftIdx)} / ${getInteriorLabel(interiorPages[rightIdx], rightIdx)}`;
  };

  const getLeafZIndex = (leafIndex: number) => {
    if (turningLeaf === leafIndex) return 50;
    const isFlipped = leafIndex >= totalLeaves - flippedCount;
    return isFlipped ? totalLeaves - leafIndex : leafIndex + 1;
  };

  const containerMaxWidth = isDetail
    ? 'min(1360px, 95vw, calc((100vh - 110px) * 2))'
    : 'min(1240px, 93vw, calc((100vh - 130px) * 2))';
  const containerMaxHeight = isDetail ? 'calc(100vh - 110px)' : 'calc(100vh - 130px)';

  // Shared minimal, artwork-first page content renderer
  const renderArtworkPageContent = ({
    pageKey,
    page,
    fallbackPageNum,
    isLeftPage,
    showPalette = false,
    rounded = false,
    isFinalPlate = false,
    priority = false,
  }: {
    pageKey: string;
    page: SketchbookPageData;
    fallbackPageNum: string;
    isLeftPage: boolean;
    showPalette?: boolean;
    rounded?: boolean;
    isFinalPlate?: boolean;
    priority?: boolean;
  }) => {
    const pageNumLabel = formatPageNum(page.pageNumber, fallbackPageNum);

    if (page.isBlank) {
      return (
        <div className="flex-1 min-h-0 flex flex-col justify-between relative z-10 select-none">
          <div
            className={`flex items-center pb-1.5 text-[10px] sm:text-xs font-mono text-[#54422b]/45 shrink-0 ${
              isLeftPage ? 'justify-start' : 'justify-end'
            }`}
          >
            <span className="font-bold">{pageNumLabel}</span>
          </div>
          <div className="flex-1" aria-hidden="true" />
        </div>
      );
    }

    const sectionLabel = t(page.sectionHeaderEs, page.sectionHeaderEn);
    const titleLabel = t(page.titleEs, page.titleEn);
    const altLabel = t(page.imageAltEs || page.titleEs, page.imageAltEn || page.titleEn);
    const caption = t(
      page.quoteEs || page.notesEs || '',
      page.quoteEn || page.notesEn || ''
    );
    const paletteList = showPalette ? page.palette || project.palette : undefined;
    const hasImage = Boolean(page.imageUrl && page.imageUrl.trim().length > 0);

    return (
      <div className="flex-1 min-h-0 flex flex-col relative z-10">
        {/* Slim Header Row */}
        <div className="flex items-center justify-between pb-1.5 border-b border-[#2b2b2b]/12 text-[10px] sm:text-xs font-mono text-[#54422b] shrink-0">
          {isLeftPage ? (
            <>
              <span className="font-bold">{pageNumLabel}</span>
              <span className="font-bold uppercase tracking-wider truncate ml-2">{sectionLabel}</span>
            </>
          ) : (
            <>
              <span className="font-bold uppercase tracking-wider truncate mr-2">{sectionLabel}</span>
              <span className="font-bold shrink-0">{pageNumLabel}</span>
            </>
          )}
        </div>

        {/* Compact Single-Line Decorated Title */}
        <div className="mt-1.5 mb-1.5 flex items-center justify-between gap-2 shrink-0">
          <h4 className="font-serif italic font-bold text-sm sm:text-base text-[#1c1917] truncate">
            {titleLabel}
          </h4>
          {paletteList && paletteList.length > 0 && (
            <div className="flex items-center gap-1 shrink-0">
              {copiedHex && (
                <span className="text-[10px] font-mono text-[#5b6c4b] font-bold flex items-center gap-0.5 mr-1">
                  <Check size={11} aria-hidden="true" />
                  {copiedHex}
                </span>
              )}
              {paletteList.map((color, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCopyHex(color.hex);
                  }}
                  className="no-flip w-4 h-4 sm:w-5 sm:h-5 border border-black/20 hover:scale-110 transition-transform cursor-pointer shadow-xs"
                  style={{ backgroundColor: color.hex }}
                  title={`${t(color.nameEs, color.nameEn)} (${color.hex})`}
                  aria-label={`${t('Copiar color', 'Copy color')}: ${t(color.nameEs, color.nameEn)} ${color.hex}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Dominant Clickable Artwork Plate (~80%+ of page height) or Pending Frame */}
        <div className="flex-1 min-h-0 flex flex-col">
          {hasImage ? (
            <ArtworkPlate
              pageKey={pageKey}
              imageUrl={page.imageUrl}
              alt={altLabel}
              hotspots={page.hotspots}
              activeHotspot={activeHotspot}
              onSelectHotspot={setActiveHotspot}
              onZoom={handleOpenZoom}
              rounded={rounded}
              widthParam={isFinalPlate ? 1300 : 1100}
              priority={priority}
              t={t}
            />
          ) : (
            <div
              className={`flex-1 min-h-0 w-full border border-dashed border-[#2b2b2b]/18 bg-[#faf6ee]/60 flex flex-col items-center justify-center text-center px-4 select-none ${
                rounded ? 'rounded-xl' : 'rounded-none'
              }`}
            >
              <span className="w-2.5 h-2.5 rotate-45 border border-[#54422b]/35 mb-2.5" aria-hidden="true" />
              <span className="font-serif italic text-xs sm:text-sm text-[#54422b]/75">
                {t('Lámina en preparación', 'Plate in progress')}
              </span>
            </div>
          )}
        </div>

        {/* Single Minimal Caption Line */}
        <div className="pt-1.5 mt-1.5 border-t border-[#2b2b2b]/10 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-[#4a4237] shrink-0">
          <p className="font-serif italic truncate">
            {caption || titleLabel}
          </p>
          {hasImage && (
            <span className="text-[10px] font-mono text-[#54422b] font-bold shrink-0">
              {t('Clic para ampliar', 'Click to zoom')}
            </span>
          )}
        </div>
      </div>
    );
  };

  // Process Notes Page Content (shown on left side before Ficha de Proyecto for even-length artwork sets)
  const renderProcessNotesContent = (interiorIdx: number, compact = false) => {
    const pageNum = formatPageNum(`PÁG. ${String(interiorIdx + 1).padStart(2, '0')}`);
    const paletteList = project.palette || [];

    return (
      <div className="flex-1 min-h-0 flex flex-col justify-between py-0.5 relative z-10 gap-3">
        <div className="flex flex-col gap-3 min-h-0">
          <div className="flex items-center justify-between pb-1.5 border-b border-[#2b2b2b]/15 text-[10px] sm:text-xs font-mono text-[#54422b] shrink-0">
            <span className="font-bold">{pageNum}</span>
            <span className="font-bold tracking-wider uppercase">
              {t('NOTAS DE PROCESO', 'PROCESS NOTES')}
            </span>
          </div>

          <div>
            <h3 className={`font-serif italic font-bold text-[#1c1917] ${compact ? 'text-base mb-1.5' : 'text-base sm:text-lg md:text-xl mb-2'}`}>
              {t(pages.page06?.titleEs || 'Metodología & Paleta', pages.page06?.titleEn || 'Methodology & Palette')}
            </h3>
            <p className={`font-serif italic text-[#332e26] leading-relaxed ${compact ? 'text-xs line-clamp-5' : 'text-xs sm:text-sm'}`}>
              {t(pages.page06?.notesEs || project.techniqueEs, pages.page06?.notesEn || project.techniqueEn)}
            </p>
          </div>

          {paletteList.length > 0 && (
            <div className={`p-3 bg-[#efe9d9]/85 border border-[#3d362e]/20 ${compact ? 'rounded-xl' : 'rounded-none'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#54422b]">
                  {t('Paleta Cromática', 'Color Palette')}
                </span>
                {copiedHex && (
                  <span className="text-[10px] font-mono text-[#5b6c4b] font-bold flex items-center gap-0.5">
                    <Check size={11} aria-hidden="true" />
                    {copiedHex}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {paletteList.map((color, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyHex(color.hex);
                    }}
                    className="no-flip flex items-center gap-1.5 text-left group cursor-pointer"
                    title={`${t('Copiar', 'Copy')} ${color.hex}`}
                  >
                    <span
                      className="w-5 h-5 shrink-0 border border-black/25 shadow-xs group-hover:scale-110 transition-transform"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span className="min-w-0">
                      <span className="block text-[10px] font-mono font-bold text-[#1c1917] truncate">
                        {color.hex}
                      </span>
                      <span className="block text-[9px] font-serif italic text-[#4a4237] truncate">
                        {t(color.nameEs, color.nameEn)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-[#2b2b2b]/15 flex items-center justify-between text-[10px] sm:text-xs font-mono text-[#54422b] shrink-0">
          <span className="font-semibold">{t('DESARROLLO VISUAL', 'VISUAL DEVELOPMENT')}</span>
          <span className="font-bold">MMP · {project.year}</span>
        </div>
      </div>
    );
  };

  // Ficha de Proyecto (Project Sheet: Description + Technical Metadata Grid below)
  const renderProjectSheetContent = (interiorIdx: number, compact = false) => {
    const sheetPageNum = formatPageNum(`PÁG. ${String(interiorIdx + 1).padStart(2, '0')}`);
    const description = t(project.descriptionEs, project.descriptionEn);
    const artisticNotes = t(project.notesEs, project.notesEn);

    return (
      <div className="flex-1 min-h-0 flex flex-col justify-between relative z-10 gap-2.5 sm:gap-3">
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-1.5 border-b border-[#2b2b2b]/15 text-[10px] sm:text-xs font-mono text-[#54422b] shrink-0">
          <span className="font-bold uppercase tracking-[0.18em]">
            {t('FICHA DE PROYECTO', 'PROJECT SHEET')}
          </span>
          <span className="font-bold">{sheetPageNum}</span>
        </div>

        {/* Project Title & Description */}
        <div className={`flex-1 min-h-0 flex flex-col justify-center bg-[#fcfaf4] border border-[#3d362e]/20 p-3 sm:p-4 shadow-inner overflow-y-auto ${compact ? 'rounded-xl' : 'rounded-none'}`}>
          <div className="pb-2 mb-2 border-b border-[#3d362e]/15">
            <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.18em] text-[#54422b] font-bold block">
              {t(project.projectTypeEs, project.projectTypeEn)}
            </span>
            <h3 className={`font-serif italic font-bold text-[#1c1917] leading-tight mt-0.5 ${compact ? 'text-base' : 'text-base sm:text-lg md:text-xl'}`}>
              {t(project.titleEs, project.titleEn)}
            </h3>
          </div>

          <p className={`font-serif text-[#2b2620] leading-relaxed ${compact ? 'text-xs' : 'text-xs sm:text-sm'}`}>
            {description}
          </p>

          {artisticNotes && artisticNotes !== description && (
            <p className={`font-serif italic text-[#4a4237] leading-relaxed mt-2 pt-2 border-t border-[#3d362e]/10 ${compact ? 'text-[11px] line-clamp-3' : 'text-[11px] sm:text-xs'}`}>
              {artisticNotes}
            </p>
          )}
        </div>

        {/* Technical Details Grid (Software, Rol, Categoría, Año, Expediente, Láminas) */}
        <div className={`grid grid-cols-2 gap-x-3 gap-y-2 p-3 sm:p-3.5 bg-[#efe9d9]/90 border border-[#3d362e]/20 text-[11px] sm:text-xs font-mono text-[#1c1917] shrink-0 ${compact ? 'rounded-xl' : 'rounded-none'}`}>
          <div>
            <span className="text-[#54422b] font-bold block text-[9px] sm:text-[10px] uppercase tracking-wider">
              {t('Software', 'Software')}
            </span>
            <span className="font-semibold block leading-snug">{project.tools}</span>
          </div>
          <div>
            <span className="text-[#54422b] font-bold block text-[9px] sm:text-[10px] uppercase tracking-wider">
              {t('Rol', 'Role')}
            </span>
            <span className="font-semibold block leading-snug">{t(project.roleEs, project.roleEn)}</span>
          </div>
          <div>
            <span className="text-[#54422b] font-bold block text-[9px] sm:text-[10px] uppercase tracking-wider">
              {t('Categoría', 'Category')}
            </span>
            <span className="font-semibold block truncate">{t(project.categoryEs, project.categoryEn)}</span>
          </div>
          <div>
            <span className="text-[#54422b] font-bold block text-[9px] sm:text-[10px] uppercase tracking-wider">
              {t('Año', 'Year')}
            </span>
            <span className="font-semibold block">{project.year}</span>
          </div>
          <div>
            <span className="text-[#54422b] font-bold block text-[9px] sm:text-[10px] uppercase tracking-wider">
              {t('Expediente', 'Dossier')}
            </span>
            <span className="font-semibold block truncate">{localizedVol}</span>
          </div>
          <div>
            <span className="text-[#54422b] font-bold block text-[9px] sm:text-[10px] uppercase tracking-wider">
              {t('Láminas', 'Plates')}
            </span>
            <span className="font-semibold block">
              {artworkPages.filter((p) => !p.isBlank && Boolean(p.imageUrl)).length} {t('piezas', 'pieces')}
            </span>
          </div>
        </div>

        {/* Minimal Footer */}
        <div className="pt-1.5 border-t border-[#2b2b2b]/15 flex items-center justify-between text-[10px] sm:text-xs font-mono text-[#54422b] shrink-0">
          <span className="font-serif italic font-bold text-[#1c1917] text-xs sm:text-sm">
            Marina Martín Prieto
          </span>
          <span className="font-bold uppercase tracking-wider">
            {localizedVol} · {project.year}
          </span>
        </div>
      </div>
    );
  };

  // Render an interior page for either Desktop or Mobile
  const renderInteriorPage = (
    entry: InteriorPage,
    interiorIdx: number,
    options: { isLeftPage: boolean; rounded?: boolean; keyPrefix: string; priority?: boolean }
  ) => {
    if (entry.kind === 'artwork') {
      return renderArtworkPageContent({
        pageKey: `${options.keyPrefix}-art-${entry.index}`,
        page: entry.page,
        fallbackPageNum: `PÁG. ${String(entry.index + 1).padStart(2, '0')}`,
        isLeftPage: options.isLeftPage,
        showPalette: entry.showPalette,
        rounded: options.rounded,
        isFinalPlate: entry.isFinalPlate,
        priority: options.priority,
      });
    }
    if (entry.kind === 'process-notes') {
      return renderProcessNotesContent(interiorIdx, Boolean(options.rounded));
    }
    return renderProjectSheetContent(interiorIdx, Boolean(options.rounded));
  };

  const renderMobilePage = (pageIdx: number) => {
    if (pageIdx === 0) {
      return (
        <div
          className="w-full h-full rounded-2xl overflow-hidden p-5 flex flex-col justify-between border border-white/20 select-none relative"
          style={{
            backgroundColor: project.coverColor,
            backgroundImage: `
              radial-gradient(circle at 50% 30%, rgba(255, 255, 255, 0.08) 0%, transparent 70%),
              linear-gradient(160deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.72) 100%)
            `,
          }}
        >
          <div className="absolute inset-2 rounded-xl border border-white/[0.08] pointer-events-none" />
          <div className="flex items-center justify-between text-xs font-mono tracking-widest text-bone relative z-10">
            <span className="uppercase font-semibold tracking-[0.2em]">{localizedVol}</span>
            <span className="font-semibold text-bone-muted">{project.year}</span>
          </div>

          <div className="my-auto py-1 relative z-10">
            <div className="p-1 rounded-xl bg-black/70 border border-white/20 shadow-xl">
              <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-black/90">
                <ProgressiveImage
                  src={activeCover.imageUrl}
                  alt={`${t('Lámina de portada de', 'Cover artwork of')} ${t(project.titleEs, project.titleEn)}`}
                  widthParam={900}
                  priority={true}
                  style={{ objectPosition: activeCover.coverPosition }}
                  className="w-full h-full object-cover"
                  containerClassName="w-full h-full"
                />
              </div>
            </div>
          </div>

          <div className="pb-1 relative z-10">
            <div className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#B8C5A8] font-bold mb-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rotate-45 organic-diamond-sm bg-[#B8C5A8]" />
              <span>{t(project.categoryEs, project.categoryEn)}</span>
            </div>
            <h3 className="font-serif italic font-bold text-base text-bone leading-tight mb-2 truncate">
              {t(project.titleEs, project.titleEn)}
            </h3>
            <button
              type="button"
              onClick={nextMobilePage}
              className="w-full py-2.5 px-4 rounded-xl bg-vampire-red hover:bg-[#e8b4b8] text-black hover:text-black text-xs font-mono font-bold uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <span>{t('ABRIR CUADERNO', 'OPEN SKETCHBOOK')}</span>
              <span>➔</span>
            </button>
          </div>
        </div>
      );
    }

    if (pageIdx === maxMobileIndex) {
      return (
        <div
          className="w-full h-full rounded-2xl overflow-hidden p-6 flex flex-col justify-between border border-white/20 select-none relative"
          style={{
            backgroundColor: project.coverColor,
            backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.05) 0%, rgba(0,0,0,0.8) 100%)',
          }}
        >
          <div className="absolute inset-2 rounded-xl border border-white/[0.08] pointer-events-none" />
          <div className="text-right text-[10px] font-mono text-bone-muted uppercase relative z-10">
            {localizedVol} · {project.year}
          </div>
          <div className="my-auto text-center flex flex-col items-center relative z-10">
            <div className="w-14 h-14 rounded-2xl border border-white/20 flex items-center justify-center text-bone font-serif italic text-xl shadow-inner mb-3 bg-black/40">
              MMP
            </div>
            <h4 className="font-serif italic text-bone text-base font-bold">
              Marina Martín Prieto
            </h4>
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#B8C5A8] mt-1 font-semibold">
              {t('ARCHIVO PRIVADO DE ESTUDIO', 'PRIVATE STUDIO ARCHIVE')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobilePageIndex(0)}
            className="w-full py-2.5 px-4 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-bone text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 relative z-10 cursor-pointer"
          >
            <span>↺</span>
            <span>{t('VOLVER A LA PORTADA', 'BACK TO COVER')}</span>
          </button>
        </div>
      );
    }

    const interiorIdx = pageIdx - 1;
    const entry = interiorPages[interiorIdx];
    if (!entry) return null;

    const texture = PAPER_TEXTURES[interiorIdx % PAPER_TEXTURES.length];
    return (
      <div className="w-full h-full bg-[#fdfbf7] p-4 flex flex-col relative overflow-hidden text-[#1c1917]">
        <PaperTextureOverlay type={texture} seed={interiorIdx + 1} opacity={0.05} />
        {renderInteriorPage(entry, interiorIdx, {
          isLeftPage: interiorIdx % 2 === 0,
          rounded: true,
          keyPrefix: 'm',
          priority: true,
        })}
      </div>
    );
  };

  const currentMobileMeta = mobilePages[mobilePageIndex] || mobilePages[0];
  const leafIndices = useMemo(
    () => Array.from({ length: totalLeaves }, (_, i) => i),
    [totalLeaves]
  );

  return (
    <motion.div
      initial={isDetail ? { opacity: 0, scale: 0.98 } : { opacity: 0, scale: 0.96 }}
      animate={isDetail ? { opacity: 1, scale: 1 } : undefined}
      whileInView={!isDetail ? { opacity: 1, scale: 1 } : undefined}
      viewport={{ once: true }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className={`book-section relative w-full flex flex-col items-center justify-center select-none py-1 ${className}`}
      role="region"
      aria-roledescription={t('Cuaderno interactivo', 'Interactive sketchbook')}
      aria-label={`${t('Cuaderno de bocetos 3D:', '3D sketchbook:')} ${t(project.titleEs, project.titleEn)}`}
    >
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {getSpreadAnnouncement()}
      </div>

      {isMobile ? (
        <div className="w-full flex flex-col items-center max-w-[440px] mx-auto px-1 py-1">
          {/* Mobile Top Navigation Bar */}
          <div className="w-full flex items-center justify-between gap-2 mb-2 px-1">
            <button
              type="button"
              onClick={prevMobilePage}
              disabled={mobilePageIndex === 0}
              className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center border transition-all ${
                mobilePageIndex === 0
                  ? 'opacity-25 border-white/10 text-white/30 cursor-not-allowed'
                  : 'border-white/20 bg-black/70 hover:bg-[#e8b4b8] text-bone hover:text-black cursor-pointer shadow-md active:scale-95'
              }`}
              aria-label={t('Página anterior', 'Previous page')}
            >
              <ChevronLeft size={20} />
            </button>

            <div className="flex flex-col items-center text-center">
              <span className="text-[10px] font-mono tracking-widest text-[#e8b4b8] font-bold">
                {currentMobileMeta.num} · {mobilePageIndex + 1} / {mobilePages.length}
              </span>
              <span className="text-xs font-serif font-bold text-bone truncate max-w-[210px]">
                {t(currentMobileMeta.titleEs, currentMobileMeta.titleEn)}
              </span>
            </div>

            <button
              type="button"
              onClick={nextMobilePage}
              disabled={mobilePageIndex === maxMobileIndex}
              className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center border transition-all ${
                mobilePageIndex === maxMobileIndex
                  ? 'opacity-25 border-white/10 text-white/30 cursor-not-allowed'
                  : 'border-white/20 bg-black/70 hover:bg-[#e8b4b8] text-bone hover:text-black cursor-pointer shadow-md active:scale-95'
              }`}
              aria-label={t('Página siguiente', 'Next page')}
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Single Page Card */}
          <div
            className="w-full aspect-[4/5] relative select-none"
            style={{ perspective: 1400 }}
          >
            <AnimatePresence mode="wait" custom={mobileDirection}>
              <motion.div
                key={mobilePageIndex}
                custom={mobileDirection}
                variants={mobileFlipVariants}
                initial="enter"
                animate="center"
                exit="exit"
                onPanEnd={(_e, info) => {
                  if (info.offset.x < -30) nextMobilePage();
                  else if (info.offset.x > 30) prevMobilePage();
                }}
                className="w-full h-full relative rounded-2xl overflow-hidden shadow-2xl border border-white/20 select-none flex flex-col justify-between"
                style={{
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                }}
              >
                {renderMobilePage(mobilePageIndex)}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Pagination Dots */}
          <div className="flex items-center justify-center gap-1 mt-3 py-1 flex-wrap">
            {mobilePages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => goToMobilePage(idx)}
                className="transition-all duration-200 cursor-pointer min-h-[28px] min-w-[12px] flex items-center justify-center"
                aria-label={`${t('Ir a página', 'Go to page')} ${idx + 1}`}
              >
                <span
                  className={`block transition-all duration-200 ${
                    idx === mobilePageIndex
                      ? 'w-5 h-2 rounded-full bg-[#e8b4b8] shadow-[0_0_8px_rgba(232,180,184,0.7)]'
                      : 'w-2 h-2 rounded-full bg-white/25 hover:bg-white/50'
                  }`}
                />
              </button>
            ))}
          </div>

          <span className="text-[10px] font-mono tracking-wider text-bone-muted/60 mt-0.5 pointer-events-none text-center">
            {t('✦ Desliza para pasar · Toca la imagen para ampliar', '✦ Swipe to turn · Tap image to zoom')}
          </span>
        </div>
      ) : (
        <div
          ref={stageRef}
          className="relative w-full flex items-center justify-center"
          style={{
            maxWidth: containerMaxWidth,
            maxHeight: containerMaxHeight,
          }}
        >
          <div
            ref={parallaxRef}
            className="relative w-full h-full flex items-center justify-center"
            style={{
              transformStyle: 'preserve-3d',
              perspective: '2200px',
            }}
          >
            {/* Physical Ground & Desk Drop Shadows (pure radial gradient, no filter blur pass) */}
            <div
              ref={shadowRef}
              className="absolute -inset-6 sm:-inset-8 -bottom-10 rounded-[2rem] pointer-events-none z-0"
              style={{
                background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.38) 42%, transparent 72%)',
              }}
              aria-hidden="true"
            />
            <div
              className="absolute inset-x-6 -bottom-5 h-14 rounded-full pointer-events-none z-0"
              style={{
                boxShadow: '0 26px 50px -5px rgba(0,0,0,0.88)',
              }}
              aria-hidden="true"
            />

            {/* 3D BOOK CONTAINER */}
            <motion.div
              ref={containerRef}
              className="book-container relative w-full h-full aspect-[2/1]"
              style={{
                perspective: '2200px',
                maxHeight: containerMaxHeight,
              }}
              onClick={(e) => e.stopPropagation()}
              animate={{
                x: isCoverClosed ? '-25%' : isBackClosed ? '25%' : '0%',
              }}
              transition={{
                duration: FLIP_DURATION,
                ease: FLIP_EASE,
              }}
              onPanEnd={(_e, info) => {
                if (info.offset.x < -35) turnRight();
                else if (info.offset.x > 35) turnLeft();
              }}
            >
              {/* Central Gutter Crease */}
              {!isCoverClosed && !isBackClosed && (
                <>
                  <div
                    className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-12 sm:w-16 pointer-events-none z-35 bg-gradient-to-r from-transparent via-black/45 to-transparent mix-blend-multiply opacity-80"
                    aria-hidden="true"
                  />
                  <div
                    className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1.5px] pointer-events-none z-40 bg-black/60 shadow-[0_0_5px_rgba(0,0,0,0.8)]"
                    aria-hidden="true"
                  />
                  <div
                    className="absolute top-0 bottom-0 left-[calc(50%-44px)] sm:left-[calc(50%-56px)] w-11 sm:w-14 pointer-events-none z-30 bg-gradient-to-r from-transparent via-black/10 to-black/28 mix-blend-multiply"
                    aria-hidden="true"
                  />
                  <div
                    className="absolute top-0 bottom-0 left-1/2 w-11 sm:w-14 pointer-events-none z-30 bg-gradient-to-r from-black/28 via-black/10 to-transparent mix-blend-multiply"
                    aria-hidden="true"
                  />
                </>
              )}

              {/* Turning ambient shadows */}
              <motion.div
                className="pointer-events-none absolute top-0 bottom-0 right-0 w-1/2 z-10"
                style={{
                  background: 'linear-gradient(to right, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.1) 25%, transparent 60%)',
                }}
                animate={{
                  opacity:
                    turningLeaf !== null
                      ? turnDirection === 'forward'
                        ? [0.35, 0.15, 0]
                        : [0, 0.15, 0.35]
                      : 0,
                }}
                transition={{ duration: FLIP_DURATION, ease: FLIP_EASE }}
                aria-hidden="true"
              />
              <motion.div
                className="pointer-events-none absolute top-0 bottom-0 left-0 w-1/2 z-10"
                style={{
                  background: 'linear-gradient(to left, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.1) 25%, transparent 60%)',
                }}
                animate={{
                  opacity:
                    turningLeaf !== null
                      ? turnDirection === 'forward'
                        ? [0, 0.2, 0]
                        : [0.2, 0.1, 0]
                      : 0,
                }}
                transition={{ duration: FLIP_DURATION, ease: FLIP_EASE }}
                aria-hidden="true"
              />

              {/* Left Navigation Arrow */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  turnLeft();
                }}
                disabled={flippedCount === 0}
                className={`absolute -left-4 sm:-left-6 md:-left-7 top-1/2 -translate-y-1/2 z-[60] w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full border flex items-center justify-center transition-all duration-300 shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vampire-red focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
                  flippedCount === 0
                    ? 'opacity-0 pointer-events-none'
                    : 'border-white/30 bg-black/90 hover:bg-vampire-red hover:border-vampire-red text-bone hover:text-black cursor-pointer hover:scale-110 active:scale-95 shadow-[0_4px_25px_rgba(0,0,0,0.85)] backdrop-blur-md'
                }`}
                aria-label={t('Página anterior', 'Previous page')}
                title={t('Página anterior (←)', 'Previous page (←)')}
              >
                <ChevronLeft className="w-6 h-6" aria-hidden="true" />
              </button>

              {/* Right Navigation Arrow */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  turnRight();
                }}
                disabled={flippedCount >= totalLeaves}
                className={`absolute -right-4 sm:-right-6 md:-right-7 top-1/2 -translate-y-1/2 z-[60] w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full border flex items-center justify-center transition-all duration-300 shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vampire-red focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
                  flippedCount >= totalLeaves
                    ? 'opacity-0 pointer-events-none'
                    : 'border-white/30 bg-black/90 hover:bg-vampire-red hover:border-vampire-red text-bone hover:text-black cursor-pointer hover:scale-110 active:scale-95 shadow-[0_4px_25px_rgba(0,0,0,0.85)] backdrop-blur-md'
                }`}
                aria-label={t('Página siguiente', 'Next page')}
                title={t('Página siguiente (→)', 'Next page (→)')}
              >
                <ChevronRight className="w-6 h-6" aria-hidden="true" />
              </button>

              {/* =============================================================== */}
              {/* DYNAMIC 3D LEAVES (Leaf 0 = bottom/back, Leaf N-1 = top/cover) */}
              {/* =============================================================== */}
              {leafIndices.map((leafIndex) => {
                const isCoverLeaf = leafIndex === totalLeaves - 1;
                const isBackLeaf = leafIndex === 0;
                const isFlipped = leafIndex >= totalLeaves - flippedCount;
                const isTurning = turningLeaf === leafIndex;

                const frontInteriorIdx = isCoverLeaf
                  ? -1
                  : isBackLeaf
                  ? interiorPages.length - 1
                  : (totalLeaves - 1 - leafIndex) * 2 - 1;

                const backInteriorIdx = isBackLeaf
                  ? -1
                  : isCoverLeaf
                  ? 0
                  : (totalLeaves - 1 - leafIndex) * 2;

                const frontEntry = frontInteriorIdx >= 0 ? interiorPages[frontInteriorIdx] : undefined;
                const backEntry = backInteriorIdx >= 0 ? interiorPages[backInteriorIdx] : undefined;

                const pointerEvents = isCoverLeaf
                  ? isBackClosed
                    ? 'none'
                    : 'auto'
                  : isBackLeaf
                  ? isCoverClosed
                    ? 'none'
                    : 'auto'
                  : isCoverClosed || isBackClosed
                  ? 'none'
                  : 'auto';

                const frontTexture =
                  frontInteriorIdx >= 0
                    ? PAPER_TEXTURES[frontInteriorIdx % PAPER_TEXTURES.length]
                    : 'rag';
                const backTexture =
                  backInteriorIdx >= 0
                    ? PAPER_TEXTURES[backInteriorIdx % PAPER_TEXTURES.length]
                    : 'botanical';

                const currentSpreadLeaf = totalLeaves - 1 - flippedCount;
                const isNearActiveSpread = Math.abs(leafIndex - currentSpreadLeaf) <= 1;

                return (
                  <motion.div
                    key={`${project.id}-leaf-${leafIndex}`}
                    className="right book-leaf absolute top-0 right-0 w-1/2 h-full cursor-pointer select-none"
                    style={{
                      transformOrigin: 'left center',
                      transformStyle: 'preserve-3d',
                      willChange: isTurning ? 'transform' : 'auto',
                      pointerEvents,
                    }}
                    animate={{
                      rotateY: isFlipped ? -180 : 0,
                      translateZ: isTurning ? 5 : 0,
                      zIndex: getLeafZIndex(leafIndex),
                    }}
                    transition={{
                      rotateY: { duration: FLIP_DURATION, ease: FLIP_EASE },
                      translateZ: { duration: FLIP_DURATION * 0.5 },
                      zIndex: { duration: 0 },
                    }}
                    onClick={(e) => {
                      const target = e.target as HTMLElement;
                      if (target.closest('button') || target.closest('a') || target.closest('.no-flip')) return;
                      if (isFlipped) turnLeft();
                      else turnRight();
                    }}
                  >
                    {/* FRONT FACE (Right side when unflipped) */}
                    {isCoverLeaf ? (
                      <figure
                        id="cover"
                        className="front absolute inset-0 m-0 w-full h-full rounded-none overflow-hidden shadow-2xl p-4 sm:p-6 md:p-8 flex flex-col justify-between border border-white/20 select-none cursor-pointer"
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'translateZ(1px)',
                          boxShadow: isTurning ? '-14px 10px 24px rgba(0,0,0,0.35)' : undefined,
                          backgroundColor: project.coverColor,
                          backgroundImage: `
                            radial-gradient(circle at 50% 30%, rgba(255, 255, 255, 0.08) 0%, transparent 70%),
                            linear-gradient(160deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.72) 100%)
                          `,
                        }}
                      >
                        <div className="absolute inset-2 sm:inset-3 rounded-none border border-white/[0.08] pointer-events-none z-10" />
                        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#B8C5A8]/40 rounded-none pointer-events-none z-20" aria-hidden="true" />
                        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#B8C5A8]/40 rounded-none pointer-events-none z-20" aria-hidden="true" />
                        <motion.div
                          className="pointer-events-none absolute inset-0 z-30"
                          style={{
                            background: 'linear-gradient(to right, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.12) 30%, transparent 70%)',
                          }}
                          animate={{ opacity: isTurning ? [0.15, 0.4, 0.15] : 0 }}
                          transition={{ duration: FLIP_DURATION, ease: FLIP_EASE }}
                          aria-hidden="true"
                        />

                        {/* Left Spine Strip */}
                        <div
                          className="absolute top-0 bottom-0 left-0 w-8 sm:w-10 z-20 flex flex-col justify-center items-center border-r border-black/50 shadow-[2px_0_10px_rgba(0,0,0,0.5)]"
                          style={{
                            backgroundColor: project.spineColor,
                            backgroundImage: 'linear-gradient(to right, rgba(0,0,0,0.6), rgba(255,255,255,0.1) 50%, rgba(0,0,0,0.5))',
                          }}
                        >
                          <div className="transform -rotate-90 whitespace-nowrap text-[9px] sm:text-[10px] uppercase tracking-[0.25em] text-bone-muted font-serif font-bold pointer-events-none">
                            <span>{localizedVol}</span>
                          </div>
                        </div>
                        <div className="absolute top-0 bottom-0 left-[34px] sm:left-[42px] w-[2px] bg-black/60 border-r border-white/10 pointer-events-none z-20 shadow-inner" />

                        {/* Cover Header */}
                        <div className="relative z-10 pl-10 sm:pl-14 pr-2 sm:pr-4 pt-1 sm:pt-2 flex items-center justify-between text-xs sm:text-sm font-mono tracking-widest text-bone">
                          <span className="uppercase font-semibold tracking-[0.2em]">{localizedVol}</span>
                          <span className="font-semibold text-bone-muted">{project.year}</span>
                        </div>

                        {/* Center Artwork Plate */}
                        <div className="relative z-10 pl-10 sm:pl-14 pr-2 sm:pr-4 my-auto py-1.5">
                          <div className="relative p-1.5 rounded-none bg-black/70 border border-white/20 shadow-2xl">
                            <div className="relative aspect-[4/3] w-full rounded-none overflow-hidden bg-black/90">
                              <ProgressiveImage
                                src={activeCover.imageUrl}
                                alt={`${t('Lámina de portada de', 'Cover artwork of')} ${t(project.titleEs, project.titleEn)}`}
                                widthParam={900}
                                priority={true}
                                style={{ objectPosition: activeCover.coverPosition }}
                                className="w-full h-full object-cover"
                                containerClassName="w-full h-full"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                            </div>
                          </div>
                        </div>

                        {/* Cover Footer */}
                        <div className="relative z-10 pl-10 sm:pl-14 pr-2 sm:pr-4 pb-1 sm:pb-2">
                          <div className="text-[10px] sm:text-xs font-mono tracking-[0.2em] uppercase text-[#B8C5A8] font-bold mb-1.5 flex items-center gap-1.5">
                            <span className="w-2 h-2 rotate-45 organic-diamond-sm bg-[#B8C5A8] shadow-[0_0_6px_rgba(184,197,168,0.7)]" aria-hidden="true" />
                            <span>{t(project.categoryEs, project.categoryEn)}</span>
                          </div>
                          <h3 className="font-serif italic font-bold text-base sm:text-xl md:text-2xl text-bone leading-tight drop-shadow-sm mb-2">
                            {t(project.titleEs, project.titleEn)}
                          </h3>
                          <div className="pt-2 border-t border-white/20 flex items-center justify-between text-xs sm:text-sm font-mono text-bone-muted">
                            <span className="tracking-wider">MARINA MARTÍN PRIETO</span>
                            <span className="text-[#B8C5A8] font-bold flex items-center gap-1">
                              {t('ABRIR', 'OPEN')} ➔
                            </span>
                          </div>
                        </div>
                      </figure>
                    ) : (
                      <figure
                        className={`front absolute inset-0 m-0 w-full h-full bg-[#fdfbf7] rounded-none overflow-hidden shadow-2xl flex flex-col border-l border-[#2b2b2b]/15 ${
                          frontEntry?.kind === 'project-sheet'
                            ? 'p-4 sm:p-6 md:p-7 justify-between'
                            : 'p-4 sm:p-5'
                        }`}
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'translateZ(1px)',
                          boxShadow: isTurning ? '-14px 10px 24px rgba(0,0,0,0.35)' : undefined,
                        }}
                      >
                        <PaperTextureOverlay type={frontTexture} seed={frontInteriorIdx + 1} opacity={0.045} />
                        {isBackLeaf && (
                          <div className="absolute top-0 bottom-0 left-0 w-8 sm:w-10 pointer-events-none bg-gradient-to-r from-black/25 via-black/10 to-transparent z-10" aria-hidden="true" />
                        )}
                        <motion.div
                          className="pointer-events-none absolute inset-0 z-30"
                          style={{
                            background: 'linear-gradient(to right, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.1) 30%, transparent 70%)',
                          }}
                          animate={{ opacity: isTurning ? [0.1, 0.35, 0.1] : 0 }}
                          transition={{ duration: FLIP_DURATION, ease: FLIP_EASE }}
                          aria-hidden="true"
                        />

                        {frontEntry &&
                          renderInteriorPage(frontEntry, frontInteriorIdx, {
                            isLeftPage: false,
                            rounded: false,
                            keyPrefix: 'd',
                            priority: isNearActiveSpread,
                          })}
                      </figure>
                    )}

                    {/* BACK FACE (Left side when flipped) */}
                    {isBackLeaf ? (
                      <figure
                        id="back-cover"
                        className="back absolute inset-0 m-0 w-full h-full rounded-none overflow-hidden shadow-2xl p-6 sm:p-8 md:p-10 flex flex-col justify-between border border-white/20"
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg) translateZ(1px)',
                          boxShadow: isTurning ? '14px 10px 24px rgba(0,0,0,0.35)' : undefined,
                          backgroundColor: project.coverColor,
                          backgroundImage: `
                            radial-gradient(circle at 50% 40%, rgba(255, 255, 255, 0.08) 0%, transparent 70%),
                            linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.75) 100%)
                          `,
                        }}
                      >
                        <div className="absolute inset-2 sm:inset-3 rounded-none border border-white/[0.08] pointer-events-none z-10" />
                        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#B8C5A8]/40 rounded-none pointer-events-none z-20" aria-hidden="true" />
                        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#B8C5A8]/40 rounded-none pointer-events-none z-20" aria-hidden="true" />
                        <motion.div
                          className="pointer-events-none absolute inset-0 z-30"
                          style={{
                            background: 'linear-gradient(to left, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.1) 30%, transparent 70%)',
                          }}
                          animate={{
                            opacity: isTurning
                              ? turnDirection === 'forward'
                                ? [0.25, 0.1, 0]
                                : [0, 0.1, 0.25]
                              : 0,
                          }}
                          transition={{ duration: FLIP_DURATION, ease: FLIP_EASE }}
                          aria-hidden="true"
                        />

                        <div className="my-auto flex flex-col items-center justify-center text-center z-10">
                          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-none border border-white/20 flex items-center justify-center text-bone font-serif italic text-xl sm:text-2xl shadow-inner mb-3 bg-black/40">
                            MMP
                          </div>
                          <h4 className="font-serif italic text-bone text-base sm:text-lg font-bold">
                            Marina Martín Prieto
                          </h4>
                          <p className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-bone-muted mt-1.5 font-semibold">
                            {t('ARCHIVO PRIVADO DE ESTUDIO', 'PRIVATE STUDIO ARCHIVE')}
                          </p>
                        </div>

                        <div className="z-10 flex items-center justify-between text-[10px] sm:text-xs font-mono text-bone-muted border-t border-white/15 pt-2.5">
                          <span>{t('ARCHIVO VISUAL · MMP', 'VISUAL ARCHIVE · MMP')}</span>
                          <span>{project.year}</span>
                        </div>
                      </figure>
                    ) : (
                      <figure
                        className={`back absolute inset-0 m-0 w-full h-full bg-[#fdfbf7] rounded-none overflow-hidden shadow-2xl flex flex-col border-r border-[#2b2b2b]/15 ${
                          backEntry?.kind === 'process-notes'
                            ? 'p-4 sm:p-6 md:p-7 justify-between'
                            : 'p-4 sm:p-5'
                        }`}
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg) translateZ(1px)',
                          boxShadow: isTurning ? '14px 10px 24px rgba(0,0,0,0.35)' : undefined,
                        }}
                      >
                        <PaperTextureOverlay type={backTexture} seed={backInteriorIdx + 1} opacity={0.045} />
                        <motion.div
                          className="pointer-events-none absolute inset-0 z-30"
                          style={{
                            background: 'linear-gradient(to left, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.1) 30%, transparent 70%)',
                          }}
                          animate={{
                            opacity: isTurning
                              ? turnDirection === 'forward'
                                ? [0.25, 0.1, 0]
                                : [0, 0.1, 0.25]
                              : 0,
                          }}
                          transition={{ duration: FLIP_DURATION, ease: FLIP_EASE }}
                          aria-hidden="true"
                        />

                        {backEntry &&
                          renderInteriorPage(backEntry, backInteriorIdx, {
                            isLeftPage: true,
                            rounded: false,
                            keyPrefix: 'd',
                            priority: isNearActiveSpread,
                          })}
                      </figure>
                    )}
                  </motion.div>
                );
              })}
            </motion.div>

            {/* Subtle Specular Tactile Lighting Sheen */}
            <div
              ref={sheenRef}
              className="pointer-events-none absolute inset-0 z-45 rounded-none opacity-10 transition-opacity"
              style={{
                background: 'radial-gradient(circle at 50% 35%, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0.08) 45%, transparent 75%)',
                mixBlendMode: 'overlay',
              }}
              aria-hidden="true"
            />
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default Sketchbook;
