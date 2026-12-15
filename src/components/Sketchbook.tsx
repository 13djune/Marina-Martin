import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  ZoomIn,
  Check,
  List,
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
  isZoomOpen?: boolean;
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
          className="no-flip absolute w-11 h-11 min-w-[44px] min-h-[44px] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center cursor-pointer group/hs z-10 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vampire-red"
          style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
          aria-label={`${t('Anotación técnica:', 'Technical note:')} ${t(hs.titleEs, hs.titleEn)}`}
        >
          <span className="w-5 h-5 rounded-full border border-[#B8C5A8] bg-black/80 text-[#B8C5A8] flex items-center justify-center text-[10px] font-bold shadow-md group-hover/hs:scale-125 transition-transform">
            ✦
          </span>
        </button>
      ))}

      {/* Subtle hover magnifying indicator on fine-pointer desktops */}
      <div
        className="pointer-events-none absolute inset-0 hidden [@media(hover:hover)_and_(pointer:fine)]:flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-[8]"
        aria-hidden="true"
      >
        <div className="px-3 py-1.5 rounded-full bg-black/75 border border-[#B8C5A8]/45 text-[#faf7f2] text-[11px] font-sans font-semibold tracking-[0.08em] uppercase flex items-center gap-1.5 shadow-lg backdrop-blur-sm">
          <ZoomIn size={13} className="text-[#B8C5A8]" />
          <span>{t('Ampliar', 'Zoom')}</span>
        </div>
      </div>

      {/* Subtle icon-only expand affordance (44x44px touch target) */}
      <button
        type="button"
        onClick={handleOpenZoom}
        className={`no-flip absolute bottom-1.5 right-1.5 w-11 h-11 min-w-[44px] min-h-[44px] bg-[#1c1917]/80 hover:bg-[#5b6c4b] text-[#faf7f2] hover:text-white flex items-center justify-center transition-all shadow-md border border-white/15 cursor-pointer z-10 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] ${
          rounded ? 'rounded-xl' : 'rounded-none'
        }`}
        aria-label={`${t('Ampliar imagen:', 'Enlarge image:')} ${alt}`}
        title={t('Ampliar imagen', 'Enlarge image')}
      >
        <Maximize2 size={15} aria-hidden="true" />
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
            className={`no-flip absolute bottom-2 left-2 right-14 p-2.5 bg-black/92 backdrop-blur-md text-bone text-xs border border-[#B8C5A8]/40 shadow-xl z-20 cursor-default ${
              rounded ? 'rounded-lg' : 'rounded-none'
            }`}
            role="region"
            aria-label={t(currentHotspot.titleEs, currentHotspot.titleEn)}
          >
            <div className="flex items-center justify-between text-[#B8C5A8] font-bold mb-0.5 sb-meta">
              <span className="pr-2 leading-snug">✦ {t(currentHotspot.titleEs, currentHotspot.titleEn)}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectHotspot(null);
                }}
                className="w-9 h-9 -mr-1.5 -my-1.5 flex items-center justify-center text-bone-muted hover:text-vampire-red cursor-pointer transition-colors shrink-0 touch-manipulation"
                aria-label={t('Cerrar nota', 'Close note')}
              >
                ✕
              </button>
            </div>
            <p className="font-body text-bone sb-caption">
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
  isZoomOpen = false,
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
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Portrait phones & portrait tablets use single-page swipe mode; landscape phones/tablets & desktops use the 2:1 open spread
      return (w < 768 && h > 500) || (w < 1024 && h > w);
    }
    return false;
  });
  const [isShortLandscape, setIsShortLandscape] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerHeight <= 500;
    }
    return false;
  });
  const [mobilePageIndex, setMobilePageIndex] = useState<number>(
    autoOpenSpread ? targetInteriorIndex + 1 : 0
  );
  const [mobileDirection, setMobileDirection] = useState<'forward' | 'backward'>('forward');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [isIndexOpen, setIsIndexOpen] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const markInteracted = useCallback(() => {
    setHasInteracted((prev) => (prev ? prev : true));
  }, []);

  const handleOpenZoom = useCallback(
    (url: string) => {
      markInteracted();
      setIsIndexOpen(false);
      if (onOpenZoom) {
        onOpenZoom(url);
      } else if (onOpenDetail) {
        onOpenDetail();
      }
    },
    [markInteracted, onOpenZoom, onOpenDetail]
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

  // Resolve current zoomable artwork URL for the mobile bottom bar's dedicated Zoom button
  const activeMobileZoomUrl = useMemo(() => {
    if (mobilePageIndex === 0) return activeCover.imageUrl;
    if (mobilePageIndex === maxMobileIndex) return null;
    const entry = interiorPages[mobilePageIndex - 1];
    if (entry && entry.kind === 'artwork' && !entry.page.isBlank && entry.page.imageUrl) {
      return entry.page.imageUrl;
    }
    return null;
  }, [mobilePageIndex, maxMobileIndex, interiorPages, activeCover.imageUrl]);

  // Mobile page handlers
  const nextMobilePage = useCallback(() => {
    if (mobilePageIndex < maxMobileIndex) {
      markInteracted();
      setIsIndexOpen(false);
      soundManager.playPageTurn();
      setMobileDirection('forward');
      setMobilePageIndex((prev) => prev + 1);
      setActiveHotspot(null);
    }
  }, [mobilePageIndex, maxMobileIndex, markInteracted]);

  const prevMobilePage = useCallback(() => {
    if (mobilePageIndex > 0) {
      markInteracted();
      setIsIndexOpen(false);
      soundManager.playPageTurn();
      setMobileDirection('backward');
      setMobilePageIndex((prev) => prev - 1);
      setActiveHotspot(null);
    }
  }, [mobilePageIndex, markInteracted]);

  const goToMobilePage = useCallback((idx: number) => {
    if (idx !== mobilePageIndex && idx >= 0 && idx <= maxMobileIndex) {
      markInteracted();
      setIsIndexOpen(false);
      soundManager.playPageTurn();
      setMobileDirection(idx > mobilePageIndex ? 'forward' : 'backward');
      setMobilePageIndex(idx);
      setActiveHotspot(null);
    } else {
      setIsIndexOpen(false);
    }
  }, [mobilePageIndex, maxMobileIndex, markInteracted]);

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

  const mobileFlipVariants = prefersReducedMotion
    ? {
        enter: { opacity: 0 },
        center: { opacity: 1, transition: { duration: 0.22 } },
        exit: { opacity: 0, transition: { duration: 0.16 } },
      }
    : {
        enter: (direction: 'forward' | 'backward') => ({
          x: direction === 'forward' ? '28%' : '-28%',
          opacity: 0,
          scale: 0.98,
        }),
        center: {
          x: '0%',
          opacity: 1,
          scale: 1,
          transition: {
            x: { duration: 0.34, ease: [0.22, 1, 0.36, 1] as const },
            opacity: { duration: 0.24 },
            scale: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
          },
        },
        exit: (direction: 'forward' | 'backward') => ({
          x: direction === 'forward' ? '-28%' : '28%',
          opacity: 0,
          scale: 0.98,
          transition: {
            x: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const },
            opacity: { duration: 0.16 },
            scale: { duration: 0.2 },
          },
        }),
      };

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setIsMobile((w < 768 && h > 500) || (w < 1024 && h > w));
      setIsShortLandscape(h <= 500);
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
    setIsIndexOpen(false);
    setHasInteracted(false);
  }, [project, autoOpenSpread, initialDesktopFlipped, targetInteriorIndex]);

  const FLIP_DURATION = prefersReducedMotion ? 0.01 : 0.72;
  const FLIP_EASE = [0.22, 1, 0.36, 1] as const;

  const turnRight = useCallback(
    (isUserAction = true) => {
      if (isTurningRef.current || flippedCount >= totalLeaves) return;
      if (isUserAction) markInteracted();
      setIsIndexOpen(false);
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
      }, prefersReducedMotion ? 40 : 750);
      setActiveHotspot(null);
    },
    [flippedCount, totalLeaves, markInteracted, prefersReducedMotion]
  );

  const turnLeft = useCallback(
    (isUserAction = true) => {
      if (isTurningRef.current || flippedCount <= 0) return;
      if (isUserAction) markInteracted();
      setIsIndexOpen(false);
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
      }, prefersReducedMotion ? 40 : 750);
      setActiveHotspot(null);
    },
    [flippedCount, totalLeaves, markInteracted, prefersReducedMotion]
  );

  // Direct jump to any spread (0 = Cover, 1..totalLeaves-1 = open spreads, totalLeaves = Back Cover)
  const jumpToSpread = useCallback(
    (targetCount: number) => {
      const clamped = Math.max(0, Math.min(totalLeaves, targetCount));
      setIsIndexOpen(false);
      if (clamped === flippedCount) return;
      markInteracted();
      soundManager.playPageTurn();
      setTurnDirection(clamped > flippedCount ? 'forward' : 'backward');
      setTurningLeaf(null);
      setFlippedCount(clamped);
      setActiveHotspot(null);
    },
    [flippedCount, totalLeaves, markInteracted]
  );

  useEffect(() => {
    if (autoOpenSpread && !hasAutoOpenedRef.current && flippedCount === initialDesktopFlipped) {
      hasAutoOpenedRef.current = true;
      if (prefersReducedMotion) {
        setFlippedCount(targetSpread);
        return;
      }
      const delay = targetSpread > 1 ? 260 : 380;
      const timer = setTimeout(() => {
        turnRight(false);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [autoOpenSpread, flippedCount, initialDesktopFlipped, targetSpread, turnRight, prefersReducedMotion]);

  useEffect(() => {
    if (isZoomOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isMobile) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          nextMobilePage();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          prevMobilePage();
        }
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        turnRight(true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        turnLeft(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isZoomOpen, isMobile, nextMobilePage, prevMobilePage, turnRight, turnLeft]);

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
    if (isMobile) {
      const meta = mobilePages[mobilePageIndex] || mobilePages[0];
      return `${meta.num} (${mobilePageIndex + 1} / ${mobilePages.length}): ${t(meta.titleEs, meta.titleEn)}`;
    }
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

  // Reserve room for top modal header + compact quick-nav footer; clamp strictly to 85dvh on mobile landscape
  const verticalChrome = isShortLandscape ? 114 : isDetail ? 164 : 184;
  const horizontalGutter = isShortLandscape ? 112 : 140;
  const containerMaxHeight = isShortLandscape
    ? `min(85dvh, calc(100dvh - ${verticalChrome}px))`
    : `calc(100dvh - ${verticalChrome}px)`;
  const containerMaxWidth = isDetail
    ? `min(1300px, calc(100vw - ${horizontalGutter}px), calc((100dvh - ${verticalChrome}px) * 2))`
    : `min(1200px, calc(100vw - ${horizontalGutter}px), calc((100dvh - ${verticalChrome}px) * 2))`;

  // Dynamic physical page stack thickness on left & right sides (in px, GPU-friendly)
  const leftStackThickness = Math.min(10, Math.max(0, flippedCount * 2));
  const rightStackThickness = Math.min(10, Math.max(0, (totalLeaves - flippedCount) * 2));

  // Quick-jump spread entries for the desktop index popover
  const desktopSpreadOptions = useMemo(() => {
    const opts: { spreadIndex: number; code: string; labelEs: string; labelEn: string }[] = [
      {
        spreadIndex: 0,
        code: '00',
        labelEs: 'Portada',
        labelEn: 'Front Cover',
      },
    ];
    for (let s = 1; s < totalLeaves; s++) {
      const leftIdx = (s - 1) * 2;
      const rightIdx = leftIdx + 1;
      const leftEntry = interiorPages[leftIdx];
      const rightEntry = interiorPages[rightIdx];
      const getShortTitle = (entry: InteriorPage | undefined, isEs: boolean) => {
        if (!entry) return '';
        if (entry.kind === 'artwork') {
          if (entry.page.isBlank) return isEs ? 'En blanco' : 'Blank';
          return isEs ? entry.page.titleEs : entry.page.titleEn;
        }
        if (entry.kind === 'process-notes') return isEs ? 'Notas de Proceso' : 'Process Notes';
        return isEs ? 'Ficha de Proyecto' : 'Project Sheet';
      };
      const pLeft = String(leftIdx + 1).padStart(2, '0');
      const pRight = String(rightIdx + 1).padStart(2, '0');
      opts.push({
        spreadIndex: s,
        code: `${pLeft}–${pRight}`,
        labelEs: `${getShortTitle(leftEntry, true)} · ${getShortTitle(rightEntry, true)}`,
        labelEn: `${getShortTitle(leftEntry, false)} · ${getShortTitle(rightEntry, false)}`,
      });
    }
    opts.push({
      spreadIndex: totalLeaves,
      code: String(interiorPages.length + 1).padStart(2, '0'),
      labelEs: 'Contraportada',
      labelEn: 'Back Cover',
    });
    return opts;
  }, [interiorPages, totalLeaves]);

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
            className={`flex items-center pb-1 sb-meta font-mono text-[#54422b]/45 shrink-0 ${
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
        <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#2b2b2b]/12 sb-meta text-[#54422b] shrink-0">
          {isLeftPage ? (
            <>
              <span className="font-mono tabular-nums font-bold shrink-0">{pageNumLabel}</span>
              <span className="font-sans font-bold uppercase tracking-[0.12em] text-right">{sectionLabel}</span>
            </>
          ) : (
            <>
              <span className="font-sans font-bold uppercase tracking-[0.12em] text-left">{sectionLabel}</span>
              <span className="font-mono tabular-nums font-bold shrink-0">{pageNumLabel}</span>
            </>
          )}
        </div>

        {/* Fluid Responsive Page Title + Palette Swatches (Zero Truncation) */}
        <div className="mt-1 mb-1 flex items-center justify-between gap-2 shrink-0">
          <h4 className="font-serif italic font-bold sb-title text-[#1c1917] min-w-0">
            {titleLabel}
          </h4>
          {paletteList && paletteList.length > 0 && (
            <div className="flex items-center gap-0.5 shrink-0">
              {copiedHex && (
                <span className="sb-grid-label font-mono text-[#5b6c4b] font-bold flex items-center gap-0.5 mr-1">
                  <Check size={10} aria-hidden="true" />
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
                  className="no-flip min-w-[24px] min-h-[24px] flex items-center justify-center cursor-pointer touch-manipulation group/swatch"
                  title={`${t(color.nameEs, color.nameEn)} (${color.hex})`}
                  aria-label={`${t('Copiar color', 'Copy color')}: ${t(color.nameEs, color.nameEn)} ${color.hex}`}
                >
                  <span
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 border border-black/20 group-hover/swatch:scale-110 transition-transform shadow-xs block"
                    style={{ backgroundColor: color.hex }}
                  />
                </button>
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
              <span className="w-2.5 h-2.5 rotate-45 border border-[#54422b]/35 mb-2" aria-hidden="true" />
              <span className="font-serif italic sb-caption text-[#54422b]/75">
                {t('Lámina en preparación', 'Plate in progress')}
              </span>
            </div>
          )}
        </div>

        {/* Fluid Responsive Caption Line (Zero Clipping) */}
        <div className="pt-1 mt-1 border-t border-[#2b2b2b]/10 flex items-center justify-between gap-2 sb-caption text-[#4a4237] shrink-0">
          <p className="font-body italic min-w-0">
            {caption || titleLabel}
          </p>
        </div>
      </div>
    );
  };

  // Process Notes Page Content (Fluid Container-Query Responsive, Zero Scrollbars)
  const renderProcessNotesContent = (interiorIdx: number, compact = false) => {
    const pageNum = formatPageNum(`PÁG. ${String(interiorIdx + 1).padStart(2, '0')}`);
    const paletteList = project.palette || [];
    const notesText = t(
      pages.page06?.notesEs || project.techniqueEs,
      pages.page06?.notesEn || project.techniqueEn
    );
    const isDenseNotes = notesText.length > 180;

    return (
      <div className="flex-1 min-h-0 flex flex-col justify-between relative z-10 sb-gap">
        <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#2b2b2b]/15 sb-meta text-[#54422b] shrink-0">
          <span className="font-mono tabular-nums font-bold shrink-0">{pageNum}</span>
          <span className="font-sans font-bold tracking-[0.12em] uppercase text-right">
            {t('Notas de proceso', 'Process notes')}
          </span>
        </div>

        <div className="flex-1 min-h-0 flex flex-col justify-center sb-gap">
          <div>
            <h3 className="font-serif italic font-bold text-[#1c1917] sb-sheet-heading mb-1.5">
              {t(pages.page06?.titleEs || 'Metodología & Paleta', pages.page06?.titleEn || 'Methodology & Palette')}
            </h3>
            <p className={`font-body text-[#332e26] ${isDenseNotes ? 'sb-sheet-body-dense' : 'sb-sheet-body'}`}>
              {notesText}
            </p>
          </div>

          {paletteList.length > 0 && (
            <div className={`sb-pad-grid bg-[#efe9d9]/85 border border-[#3d362e]/20 shrink-0 ${compact ? 'rounded-xl' : 'rounded-none'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="sb-grid-label font-sans uppercase tracking-[0.12em] font-bold text-[#54422b]">
                  {t('Paleta Cromática', 'Color Palette')}
                </span>
                {copiedHex && (
                  <span className="sb-grid-label font-mono text-[#5b6c4b] font-bold flex items-center gap-0.5">
                    <Check size={10} aria-hidden="true" />
                    {copiedHex}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-x-2.5 gap-y-1.5">
                {paletteList.map((color, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyHex(color.hex);
                    }}
                    className="no-flip flex items-center gap-1.5 text-left group cursor-pointer min-w-0"
                    title={`${t('Copiar', 'Copy')} ${color.hex}`}
                  >
                    <span
                      className="w-4 h-4 shrink-0 border border-black/25 shadow-xs group-hover:scale-110 transition-transform"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block sb-grid-label font-mono tabular-nums font-bold text-[#1c1917]">
                        {color.hex}
                      </span>
                      <span className="block sb-grid-label font-sans text-[#4a4237]">
                        {t(color.nameEs, color.nameEn)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="pt-1 border-t border-[#2b2b2b]/15 flex items-center justify-between gap-2 sb-meta text-[#54422b] shrink-0">
          <span className="font-sans font-semibold uppercase tracking-[0.12em]">{t('Desarrollo visual', 'Visual development')}</span>
          <span className="font-mono font-bold shrink-0">MMP · {localizedVol}</span>
        </div>
      </div>
    );
  };

  // Ficha de Proyecto (Fluid Container-Query Responsive, Zero Scrollbars, Zero Clipping)
  const renderProjectSheetContent = (interiorIdx: number, compact = false) => {
    const sheetPageNum = formatPageNum(`PÁG. ${String(interiorIdx + 1).padStart(2, '0')}`);
    const description = t(project.descriptionEs, project.descriptionEn);
    const artisticNotes = t(project.notesEs, project.notesEn);
    const hasDistinctNotes = Boolean(artisticNotes && artisticNotes !== description);
    const totalChars = description.length + (hasDistinctNotes ? artisticNotes.length : 0);
    const isDenseSheet = totalChars > 300;

    return (
      <div className="flex-1 min-h-0 flex flex-col justify-between relative z-10 sb-gap">
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#2b2b2b]/15 sb-meta text-[#54422b] shrink-0">
          <span className="font-sans font-bold uppercase tracking-[0.14em]">
            {t('Ficha de proyecto', 'Project sheet')}
          </span>
          <span className="font-mono tabular-nums font-bold shrink-0">{sheetPageNum}</span>
        </div>

        {/* Project Title & Description — Automatically Scales to Fit Without Scrolling */}
        <div className={`flex-1 min-h-0 flex flex-col justify-center bg-[#fcfaf4] border border-[#3d362e]/20 sb-pad-box shadow-inner ${compact ? 'rounded-xl' : 'rounded-none'}`}>
          <div className="pb-1.5 mb-1.5 border-b border-[#3d362e]/15 shrink-0">
            <span className="sb-grid-label font-sans uppercase tracking-[0.14em] text-[#54422b] font-bold block">
              {t(project.projectTypeEs, project.projectTypeEn)}
            </span>
            <h3 className="font-serif italic font-bold text-[#1c1917] sb-sheet-heading mt-0.5">
              {t(project.titleEs, project.titleEn)}
            </h3>
          </div>

          <p className={`font-body text-[#26211c] ${isDenseSheet ? 'sb-sheet-body-dense' : 'sb-sheet-body'}`}>
            {description}
          </p>

          {hasDistinctNotes && (
            <p className={`font-body italic text-[#423a30] mt-2 pt-2 border-t border-[#3d362e]/12 ${isDenseSheet ? 'sb-sheet-notes-dense' : 'sb-sheet-notes'}`}>
              {artisticNotes}
            </p>
          )}
        </div>

        {/* Technical Details Grid (Software, Rol, Categoría, Láminas) — Zero Truncation */}
        <div className={`grid grid-cols-2 gap-x-3 gap-y-1.5 sb-pad-grid bg-[#efe9d9]/90 border border-[#3d362e]/20 font-sans text-[#1c1917] shrink-0 ${compact ? 'rounded-xl' : 'rounded-none'}`}>
          <div className="min-w-0">
            <span className="text-[#54422b] font-bold block sb-grid-label uppercase tracking-[0.12em]">
              {t('Software', 'Software')}
            </span>
            <span className="font-semibold block sb-grid-val">{project.tools}</span>
          </div>
          <div className="min-w-0">
            <span className="text-[#54422b] font-bold block sb-grid-label uppercase tracking-[0.12em]">
              {t('Rol', 'Role')}
            </span>
            <span className="font-semibold block sb-grid-val">{t(project.roleEs, project.roleEn)}</span>
          </div>
          <div className="min-w-0">
            <span className="text-[#54422b] font-bold block sb-grid-label uppercase tracking-[0.12em]">
              {t('Categoría', 'Category')}
            </span>
            <span className="font-semibold block sb-grid-val">{t(project.categoryEs, project.categoryEn)}</span>
          </div>
          <div className="min-w-0">
            <span className="text-[#54422b] font-bold block sb-grid-label uppercase tracking-[0.12em]">
              {t('Láminas', 'Plates')}
            </span>
            <span className="font-semibold block sb-grid-val tabular-nums">
              {artworkPages.filter((p) => !p.isBlank && Boolean(p.imageUrl)).length} {t('piezas', 'pieces')}
            </span>
          </div>
        </div>

        {/* Minimal Footer */}
        <div className="pt-1 border-t border-[#2b2b2b]/15 flex items-center justify-between gap-2 sb-meta text-[#54422b] shrink-0">
          <span className="font-serif italic font-bold text-[#1c1917]">
            Marina Martín Prieto
          </span>
          <span className="font-mono font-bold uppercase tracking-wider shrink-0">
            {localizedVol}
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
          className="sketchbook-page-cq w-full h-full rounded-2xl overflow-hidden sb-cover-pad flex flex-col justify-between border border-white/20 select-none relative"
          style={{
            backgroundColor: project.coverColor,
            backgroundImage: `
              radial-gradient(circle at 50% 30%, rgba(255, 255, 255, 0.08) 0%, transparent 70%),
              linear-gradient(160deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.72) 100%)
            `,
          }}
        >
          <div className="absolute inset-2 rounded-xl border border-white/[0.08] pointer-events-none" />
          <div className="flex items-center justify-between sb-meta font-mono tracking-widest text-bone relative z-10">
            <span className="uppercase font-semibold tracking-[0.2em]">{localizedVol}</span>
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
            <div className="sb-meta font-sans tracking-[0.16em] uppercase text-[#B8C5A8] font-bold mb-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rotate-45 organic-diamond-sm bg-[#B8C5A8] shrink-0" />
              <span>{t(project.categoryEs, project.categoryEn)}</span>
            </div>
            <h3 className="font-serif italic font-bold sb-cover-title text-bone mb-2 text-balance">
              {t(project.titleEs, project.titleEn)}
            </h3>
            <button
              type="button"
              onClick={nextMobilePage}
              className="w-full min-h-[44px] py-2 px-4 rounded-xl bg-[#B8C5A8] hover:bg-[#faf7f2] text-[#1a2216] hover:text-[#1a2216] sb-meta font-sans font-extrabold uppercase tracking-[0.08em] flex items-center justify-center gap-2 shadow-lg cursor-pointer whitespace-nowrap"
            >
              <span>{t('Abrir cuaderno', 'Open sketchbook')}</span>
              <span aria-hidden="true">➔</span>
            </button>
          </div>
        </div>
      );
    }

    if (pageIdx === maxMobileIndex) {
      return (
        <div
          className="sketchbook-page-cq w-full h-full rounded-2xl overflow-hidden sb-cover-pad flex flex-col justify-between border border-white/20 select-none relative"
          style={{
            backgroundColor: project.coverColor,
            backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.05) 0%, rgba(0,0,0,0.8) 100%)',
          }}
        >
          <div className="absolute inset-2 rounded-xl border border-white/[0.08] pointer-events-none" />
          <div className="text-right sb-meta font-mono text-bone-muted uppercase relative z-10">
            {localizedVol}
          </div>
          <div className="my-auto text-center flex flex-col items-center relative z-10">
            <div className="sb-back-monogram rounded-2xl border border-white/20 flex items-center justify-center text-bone font-serif italic shadow-inner mb-3 bg-black/40">
              MMP
            </div>
            <h4 className="font-serif italic text-bone sb-title font-bold">
              Marina Martín Prieto
            </h4>
            <p className="sb-meta font-sans uppercase tracking-[0.16em] text-[#B8C5A8] mt-1 font-semibold">
              {t('Archivo privado de estudio', 'Private studio archive')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobilePageIndex(0)}
            className="w-full min-h-[44px] py-2 px-4 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-bone sb-meta font-sans font-bold uppercase tracking-[0.08em] flex items-center justify-center gap-2 relative z-10 cursor-pointer"
          >
            <span>↺</span>
            <span>{t('Volver a la portada', 'Back to cover')}</span>
          </button>
        </div>
      );
    }

    const interiorIdx = pageIdx - 1;
    const entry = interiorPages[interiorIdx];
    if (!entry) return null;

    const texture = PAPER_TEXTURES[interiorIdx % PAPER_TEXTURES.length];
    return (
      <div className="sketchbook-page-cq w-full h-full bg-[#fdfbf7] sb-page-pad flex flex-col relative overflow-hidden text-[#1c1917]">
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
      className={`book-section relative w-full ${isDetail ? 'h-full' : ''} flex flex-col items-center justify-center select-none py-1 ${className}`}
      role="region"
      aria-roledescription={t('Cuaderno interactivo', 'Interactive sketchbook')}
      aria-label={`${t('Cuaderno de bocetos 3D:', '3D sketchbook:')} ${t(project.titleEs, project.titleEn)}`}
    >
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {getSpreadAnnouncement()}
      </div>

      {isMobile ? (
        <div
          className="w-full h-full flex flex-col items-center justify-between max-w-[500px] mx-auto px-1 pt-0.5 pb-[max(env(safe-area-inset-bottom),0.35rem)] gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Compact Page Title Header above card */}
          <div className="w-[min(94vw,460px)] flex items-center justify-between gap-2 px-1 shrink-0">
            <span className="text-[clamp(10px,2.8vw,12px)] font-mono tabular-nums tracking-wider text-[#B8C5A8] font-bold shrink-0">
              {currentMobileMeta.num}
            </span>
            <span className="text-[clamp(11px,3.2vw,14px)] font-serif italic font-bold text-bone leading-tight text-right">
              {t(currentMobileMeta.titleEs, currentMobileMeta.titleEn)}
            </span>
          </div>

          {/* Single-Page Tactile Sketchbook Card (~92-95% width on mobile portrait, zero cropping) */}
          <div className="flex-1 min-h-0 w-full flex items-center justify-center relative">
            <div
              className="book-container relative aspect-[4/5] mx-auto select-none"
              style={{
                width: 'min(94vw, 460px, calc((100dvh - 205px) * 0.8))',
                perspective: 1400,
              }}
            >
              {/* Tactile Page Stack (Layered Paper Thickness on right & bottom) */}
              <div
                className="pointer-events-none absolute inset-0 rounded-2xl"
                style={{
                  boxShadow:
                    '3px 0 0 #dfd7c4, 5px 0 0 #c7bea8, 0 3px 0 #dfd7c4, 0 6px 0 #c7bea8, 0 22px 46px rgba(0,0,0,0.82)',
                }}
                aria-hidden="true"
              />

              <AnimatePresence mode="wait" custom={mobileDirection}>
                <motion.div
                  key={mobilePageIndex}
                  custom={mobileDirection}
                  variants={mobileFlipVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  onPanEnd={(_e, info) => {
                    if (isZoomOpen) return;
                    if (Math.abs(info.offset.x) > Math.abs(info.offset.y) && Math.abs(info.offset.x) > 36) {
                      if (info.offset.x < -36) nextMobilePage();
                      else if (info.offset.x > 36) prevMobilePage();
                    }
                  }}
                  className="w-full h-full relative rounded-2xl overflow-hidden border border-white/20 select-none flex flex-col justify-between"
                  style={{
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                  }}
                >
                  {/* Subtle left spine binding shadow for physical notebook continuity */}
                  <div
                    className="pointer-events-none absolute top-0 bottom-0 left-0 w-5 bg-gradient-to-r from-black/22 via-black/6 to-transparent z-20"
                    aria-hidden="true"
                  />
                  {renderMobilePage(mobilePageIndex)}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Dismissible First-Time Onboarding Hint */}
          <AnimatePresence>
            {!hasInteracted && (
              <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25 }}
                className="text-[11px] font-sans font-medium tracking-wide text-[#B8C5A8]/90 text-center px-3 shrink-0"
              >
                {t(
                  'Desliza o usa las flechas · Toca el arte para ampliar',
                  'Swipe or use arrows · Tap artwork to zoom'
                )}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Thumb-Friendly Bottom Control Bar (Outside Artwork, Min 44x44px Targets) */}
          <div className="interactive-control relative w-[min(94vw,460px)] shrink-0">
            {/* Quick-Jump Page Index Popover */}
            <AnimatePresence>
              {isIndexOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="absolute bottom-[calc(100%+0.5rem)] left-0 right-0 max-h-[42dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#141715]/96 border border-[#B8C5A8]/35 shadow-[0_18px_50px_rgba(0,0,0,0.9)] backdrop-blur-xl p-2 z-50"
                  role="listbox"
                  aria-label={t('Índice rápido de páginas', 'Quick page index')}
                >
                  <div className="flex flex-col gap-1">
                    {mobilePages.map((pg, idx) => {
                      const active = idx === mobilePageIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => goToMobilePage(idx)}
                          className={`w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-left transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] ${
                            active
                              ? 'bg-[#5b6c4b] text-[#faf7f2] font-bold'
                              : 'text-bone hover:bg-white/10'
                          }`}
                        >
                          <span className="text-[11px] font-mono tabular-nums text-[#B8C5A8] shrink-0">
                            {String(idx + 1).padStart(2, '0')} · {pg.num}
                          </span>
                          <span className="text-xs font-serif italic font-semibold truncate flex-1 text-right">
                            {t(pg.titleEs, pg.titleEn)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center justify-between gap-2 p-1.5 rounded-2xl bg-black/80 border border-white/15 backdrop-blur-xl shadow-2xl">
              {/* Previous */}
              <button
                type="button"
                onClick={prevMobilePage}
                disabled={mobilePageIndex === 0}
                className={`min-h-[44px] min-w-[44px] px-3 rounded-xl flex items-center justify-center border transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] ${
                  mobilePageIndex === 0
                    ? 'opacity-30 border-white/10 text-white/40 cursor-not-allowed'
                    : 'border-white/20 bg-white/10 hover:bg-[#B8C5A8] text-bone hover:text-black cursor-pointer active:scale-95'
                }`}
                aria-label={t('Página anterior', 'Previous page')}
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>

              {/* Numeric Indicator + Quick Page Index Toggle */}
              <button
                type="button"
                onClick={() => {
                  markInteracted();
                  setIsIndexOpen((prev) => !prev);
                }}
                aria-expanded={isIndexOpen}
                aria-label={t('Abrir índice rápido de páginas', 'Open quick page index')}
                className="flex-1 min-h-[44px] px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 flex items-center justify-center gap-2 text-xs font-mono tabular-nums text-bone cursor-pointer transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8]"
              >
                <List size={14} className="text-[#B8C5A8] shrink-0" aria-hidden="true" />
                <span className="font-bold">
                  {String(mobilePageIndex + 1).padStart(2, '0')} / {String(mobilePages.length).padStart(2, '0')}
                </span>
              </button>

              {/* Dedicated Zoom Button (Thumb-Friendly, Outside Artwork) */}
              <button
                type="button"
                onClick={() => {
                  if (activeMobileZoomUrl) handleOpenZoom(activeMobileZoomUrl);
                }}
                disabled={!activeMobileZoomUrl}
                className={`min-h-[44px] min-w-[44px] px-3 rounded-xl flex items-center justify-center border transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] ${
                  !activeMobileZoomUrl
                    ? 'opacity-30 border-white/10 text-white/40 cursor-not-allowed'
                    : 'border-[#B8C5A8]/45 bg-[#5b6c4b]/50 hover:bg-[#B8C5A8] text-bone hover:text-black cursor-pointer active:scale-95'
                }`}
                aria-label={t('Ampliar ilustración actual', 'Zoom current artwork')}
                title={t('Ampliar ilustración', 'Zoom artwork')}
              >
                <ZoomIn size={18} aria-hidden="true" />
              </button>

              {/* Next */}
              <button
                type="button"
                onClick={nextMobilePage}
                disabled={mobilePageIndex === maxMobileIndex}
                className={`min-h-[44px] min-w-[44px] px-3 rounded-xl flex items-center justify-center border transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] ${
                  mobilePageIndex === maxMobileIndex
                    ? 'opacity-30 border-white/10 text-white/40 cursor-not-allowed'
                    : 'border-white/20 bg-white/10 hover:bg-[#B8C5A8] text-bone hover:text-black cursor-pointer active:scale-95'
                }`}
                aria-label={t('Página siguiente', 'Next page')}
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 sm:gap-3">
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
              {/* Multi-Layer Ambient Cast Shadow: smoothly expands from compact (closed) to diffused wide (open) */}
              <motion.div
                ref={shadowRef}
                className="absolute -inset-6 sm:-inset-10 -bottom-12 rounded-[2.5rem] pointer-events-none z-0"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 58%, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.44) 44%, transparent 74%)',
                }}
                animate={{
                  scaleX: isCoverClosed || isBackClosed ? 0.54 : 1.02,
                  scaleY: isCoverClosed || isBackClosed ? 0.92 : 1.04,
                  opacity: isCoverClosed || isBackClosed ? 0.78 : 0.96,
                }}
                transition={{ duration: FLIP_DURATION, ease: FLIP_EASE }}
                aria-hidden="true"
              />
              <motion.div
                className="absolute inset-x-6 -bottom-5 h-12 rounded-full pointer-events-none z-0"
                style={{
                  boxShadow: '0 28px 55px -4px rgba(0,0,0,0.9)',
                }}
                animate={{
                  scaleX: isCoverClosed || isBackClosed ? 0.48 : 0.98,
                  opacity: isCoverClosed || isBackClosed ? 0.65 : 0.95,
                }}
                transition={{ duration: FLIP_DURATION, ease: FLIP_EASE }}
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
                  if (isZoomOpen) return;
                  if (info.offset.x < -38) turnRight(true);
                  else if (info.offset.x > 38) turnLeft(true);
                }}
              >
                {/* PHYSICAL PAGE STACK (Grosor del Papel): Left, Right & Bottom Stacked Leaf Edges */}
                {!isCoverClosed && !isBackClosed && (
                  <>
                    {/* Left outer stacked paper edges */}
                    {leftStackThickness > 0 && (
                      <div
                        className="pointer-events-none absolute top-[2px] bottom-[2px] z-[5]"
                        style={{
                          left: `-${leftStackThickness}px`,
                          width: `${leftStackThickness}px`,
                          background:
                            'repeating-linear-gradient(to right, #cfc6b2 0px, #e9e2d2 1px, #b8af9b 2px)',
                          boxShadow: 'inset 1px 0 2px rgba(0,0,0,0.35), -2px 2px 6px rgba(0,0,0,0.45)',
                        }}
                        aria-hidden="true"
                      />
                    )}
                    {/* Right outer stacked paper edges */}
                    {rightStackThickness > 0 && (
                      <div
                        className="pointer-events-none absolute top-[2px] bottom-[2px] z-[5]"
                        style={{
                          right: `-${rightStackThickness}px`,
                          width: `${rightStackThickness}px`,
                          background:
                            'repeating-linear-gradient(to left, #cfc6b2 0px, #e9e2d2 1px, #b8af9b 2px)',
                          boxShadow: 'inset -1px 0 2px rgba(0,0,0,0.35), 2px 2px 6px rgba(0,0,0,0.45)',
                        }}
                        aria-hidden="true"
                      />
                    )}
                    {/* Bottom stacked paper thickness rim */}
                    <div
                      className="pointer-events-none absolute left-0 right-0 -bottom-[5px] h-[5px] z-[4]"
                      style={{
                        background:
                          'repeating-linear-gradient(to bottom, #e8e1d0 0px, #d1c8b3 1.5px, #b5ab96 3px, #8c826f 5px)',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.55)',
                      }}
                      aria-hidden="true"
                    />
                  </>
                )}

                {/* Central Gutter Curvature & Spine Crease (soft falloff, never obscures artwork) */}
                {!isCoverClosed && !isBackClosed && (
                  <>
                    <div
                      className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-10 sm:w-14 pointer-events-none z-35"
                      style={{
                        background:
                          'linear-gradient(to right, transparent 0%, rgba(28,22,16,0.12) 28%, rgba(18,14,10,0.34) 48%, rgba(10,8,6,0.46) 50%, rgba(18,14,10,0.32) 52%, rgba(28,22,16,0.12) 72%, transparent 100%)',
                      }}
                      aria-hidden="true"
                    />
                    <div
                      className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] pointer-events-none z-40 bg-black/45"
                      aria-hidden="true"
                    />
                  </>
                )}

                {/* Dynamic Cast Shadow Projected onto Underlying Pages During Flip */}
                <motion.div
                  className="pointer-events-none absolute top-0 bottom-0 right-0 w-1/2 z-15"
                  style={{
                    background:
                      'linear-gradient(to right, rgba(0,0,0,0.36) 0%, rgba(0,0,0,0.14) 28%, transparent 65%)',
                  }}
                  animate={{
                    opacity:
                      !prefersReducedMotion && turningLeaf !== null
                        ? turnDirection === 'forward'
                          ? [0.42, 0.18, 0]
                          : [0, 0.18, 0.42]
                        : 0,
                  }}
                  transition={{ duration: FLIP_DURATION, ease: FLIP_EASE }}
                  aria-hidden="true"
                />
                <motion.div
                  className="pointer-events-none absolute top-0 bottom-0 left-0 w-1/2 z-15"
                  style={{
                    background:
                      'linear-gradient(to left, rgba(0,0,0,0.36) 0%, rgba(0,0,0,0.14) 28%, transparent 65%)',
                  }}
                  animate={{
                    opacity:
                      !prefersReducedMotion && turningLeaf !== null
                        ? turnDirection === 'forward'
                          ? [0, 0.24, 0]
                          : [0.24, 0.12, 0]
                        : 0,
                  }}
                  transition={{ duration: FLIP_DURATION, ease: FLIP_EASE }}
                  aria-hidden="true"
                />

                {/* Subtle Corner Peel Hover Affordance (Fine-pointer devices only, outside artwork) */}
                {!isCoverClosed && !isBackClosed && flippedCount < totalLeaves && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      turnRight(true);
                    }}
                    className="hidden [@media(hover:hover)_and_(pointer:fine)]:block absolute bottom-0 right-0 w-12 h-12 z-[55] cursor-pointer group/peel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8]"
                    aria-label={t('Pasar a la página siguiente', 'Turn to next page')}
                    title={t('Pasar página', 'Turn page')}
                  >
                    <span
                      className="block absolute bottom-0 right-0 w-0 h-0 group-hover/peel:w-7 group-hover/peel:h-7 transition-all duration-200 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(135deg, #f3ede0 0%, #dcd2bd 48%, rgba(0,0,0,0.22) 52%, transparent 56%)',
                        boxShadow: '-2px -2px 6px rgba(0,0,0,0.18)',
                      }}
                      aria-hidden="true"
                    />
                  </button>
                )}
                {!isCoverClosed && !isBackClosed && flippedCount > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      turnLeft(true);
                    }}
                    className="hidden [@media(hover:hover)_and_(pointer:fine)]:block absolute bottom-0 left-0 w-12 h-12 z-[55] cursor-pointer group/peel-l focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8]"
                    aria-label={t('Volver a la página anterior', 'Turn to previous page')}
                    title={t('Página anterior', 'Previous page')}
                  >
                    <span
                      className="block absolute bottom-0 left-0 w-0 h-0 group-hover/peel-l:w-7 group-hover/peel-l:h-7 transition-all duration-200 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(225deg, #f3ede0 0%, #dcd2bd 48%, rgba(0,0,0,0.22) 52%, transparent 56%)',
                        boxShadow: '2px -2px 6px rgba(0,0,0,0.18)',
                      }}
                      aria-hidden="true"
                    />
                  </button>
                )}

                {/* Left Navigation Arrow (Outside Artwork Area) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    turnLeft(true);
                  }}
                  disabled={flippedCount === 0}
                  className={`absolute -left-12 md:-left-14 top-1/2 -translate-y-1/2 z-[60] w-11 h-11 min-w-[44px] min-h-[44px] md:w-12 md:h-12 rounded-full border flex items-center justify-center transition-all duration-200 shadow-2xl touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
                    flippedCount === 0
                      ? 'opacity-0 pointer-events-none'
                      : 'border-white/30 bg-black/90 hover:bg-[#B8C5A8] hover:border-[#B8C5A8] text-bone hover:text-black cursor-pointer hover:scale-105 active:scale-95 shadow-[0_4px_25px_rgba(0,0,0,0.85)] backdrop-blur-md'
                  }`}
                  aria-label={t('Página anterior', 'Previous page')}
                  title={t('Página anterior (←)', 'Previous page (←)')}
                >
                  <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
                </button>

                {/* Right Navigation Arrow (Outside Artwork Area) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    turnRight(true);
                  }}
                  disabled={flippedCount >= totalLeaves}
                  className={`absolute -right-12 md:-right-14 top-1/2 -translate-y-1/2 z-[60] w-11 h-11 min-w-[44px] min-h-[44px] md:w-12 md:h-12 rounded-full border flex items-center justify-center transition-all duration-200 shadow-2xl touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
                    flippedCount >= totalLeaves
                      ? 'opacity-0 pointer-events-none'
                      : 'border-white/30 bg-black/90 hover:bg-[#B8C5A8] hover:border-[#B8C5A8] text-bone hover:text-black cursor-pointer hover:scale-105 active:scale-95 shadow-[0_4px_25px_rgba(0,0,0,0.85)] backdrop-blur-md'
                  }`}
                  aria-label={t('Página siguiente', 'Next page')}
                  title={t('Página siguiente (→)', 'Next page (→)')}
                >
                  <ChevronRight className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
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
                        className="sketchbook-page-cq front absolute inset-0 m-0 w-full h-full rounded-none overflow-hidden shadow-2xl sb-cover-pad flex flex-col justify-between border border-white/20 select-none cursor-pointer"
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
                          className="absolute top-0 bottom-0 left-0 w-7 sm:w-9 z-20 flex flex-col justify-center items-center border-r border-black/50 shadow-[2px_0_10px_rgba(0,0,0,0.5)]"
                          style={{
                            backgroundColor: project.spineColor,
                            backgroundImage: 'linear-gradient(to right, rgba(0,0,0,0.6), rgba(255,255,255,0.1) 50%, rgba(0,0,0,0.5))',
                          }}
                        >
                          <div className="transform -rotate-90 whitespace-nowrap sb-grid-label uppercase tracking-[0.22em] text-bone-muted font-serif font-bold pointer-events-none">
                            <span>{localizedVol}</span>
                          </div>
                        </div>
                        <div className="absolute top-0 bottom-0 left-[30px] sm:left-[38px] w-[2px] bg-black/60 border-r border-white/10 pointer-events-none z-20 shadow-inner" />

                        {/* Cover Header */}
                        <div className="relative z-10 pl-9 sm:pl-12 pr-2 sm:pr-3 pt-0.5 flex items-center justify-between sb-meta font-mono tracking-widest text-bone">
                          <span className="uppercase font-semibold tracking-[0.18em]">{localizedVol}</span>
                        </div>

                        {/* Center Artwork Plate */}
                        <div className="relative z-10 pl-9 sm:pl-12 pr-2 sm:pr-3 my-auto py-1">
                          <div className="relative p-1 rounded-none bg-black/70 border border-white/20 shadow-2xl">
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
                        <div className="relative z-10 pl-9 sm:pl-12 pr-2 sm:pr-3 pb-0.5">
                          <div className="sb-meta font-sans tracking-[0.16em] uppercase text-[#B8C5A8] font-bold mb-1 flex items-center gap-1.5">
                            <span className="w-2 h-2 rotate-45 organic-diamond-sm bg-[#B8C5A8] shadow-[0_0_6px_rgba(184,197,168,0.7)] shrink-0" aria-hidden="true" />
                            <span>{t(project.categoryEs, project.categoryEn)}</span>
                          </div>
                          <h3 className="font-serif italic font-bold sb-cover-title text-bone drop-shadow-sm mb-1.5 text-balance">
                            {t(project.titleEs, project.titleEn)}
                          </h3>
                          <div className="pt-1.5 border-t border-white/20 flex items-center justify-between gap-2 sb-meta font-sans font-semibold text-bone-muted">
                            <span className="tracking-[0.12em] uppercase">Marina Martín Prieto</span>
                            <span className="text-[#B8C5A8] font-bold uppercase tracking-[0.1em] flex items-center gap-1 shrink-0">
                              {t('Abrir', 'Open')} ➔
                            </span>
                          </div>
                        </div>
                      </figure>
                    ) : (
                      <figure
                        className="sketchbook-page-cq front absolute inset-0 m-0 w-full h-full bg-[#fdfbf7] rounded-none overflow-hidden shadow-2xl flex flex-col border-l border-[#2b2b2b]/15 sb-page-pad"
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
                        className="sketchbook-page-cq back absolute inset-0 m-0 w-full h-full rounded-none overflow-hidden shadow-2xl sb-cover-pad flex flex-col justify-between border border-white/20"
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
                          <div className="sb-back-monogram rounded-none border border-white/20 flex items-center justify-center text-bone font-serif italic shadow-inner mb-3 bg-black/40">
                            MMP
                          </div>
                          <h4 className="font-serif italic text-bone sb-title font-bold">
                            Marina Martín Prieto
                          </h4>
                          <p className="sb-meta font-sans uppercase tracking-[0.16em] text-bone-muted mt-1.5 font-semibold">
                            {t('Archivo privado de estudio', 'Private studio archive')}
                          </p>
                        </div>

                        <div className="z-10 flex items-center justify-between gap-2 sb-meta text-bone-muted border-t border-white/15 pt-2">
                          <span className="font-sans font-semibold uppercase tracking-[0.12em]">{t('Archivo visual · MMP', 'Visual archive · MMP')}</span>
                          <span className="font-mono shrink-0">{localizedVol}</span>
                        </div>
                      </figure>
                    ) : (
                      <figure
                        className="sketchbook-page-cq back absolute inset-0 m-0 w-full h-full bg-[#fdfbf7] rounded-none overflow-hidden shadow-2xl flex flex-col border-r border-[#2b2b2b]/15 sb-page-pad"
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

        {/* Desktop & Landscape Quick Navigation Bar (Outside Artwork) + Auto-Dismiss Onboarding Hint */}
        <div
          className="interactive-control relative z-40 flex flex-col items-center gap-1.5 max-w-full px-2"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Quick-Jump Spread Index Popover */}
          <AnimatePresence>
            {isIndexOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="absolute bottom-[calc(100%+0.5rem)] left-1/2 -translate-x-1/2 w-[min(90vw,380px)] max-h-[44dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#141715]/96 border border-[#B8C5A8]/35 shadow-[0_18px_50px_rgba(0,0,0,0.9)] backdrop-blur-xl p-2 z-50"
                role="listbox"
                aria-label={t('Índice de páginas del cuaderno', 'Sketchbook page index')}
              >
                <div className="flex flex-col gap-1">
                  {desktopSpreadOptions.map((opt) => {
                    const active = opt.spreadIndex === flippedCount;
                    return (
                      <button
                        key={opt.spreadIndex}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => jumpToSpread(opt.spreadIndex)}
                        className={`w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] ${
                          active
                            ? 'bg-[#5b6c4b] text-[#faf7f2] font-bold'
                            : 'text-bone hover:bg-white/10'
                        }`}
                      >
                        <span className="text-[11px] font-mono tabular-nums text-[#B8C5A8] shrink-0">
                          {opt.code}
                        </span>
                        <span className="text-xs font-serif italic font-semibold truncate flex-1">
                          {t(opt.labelEs, opt.labelEn)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div
            className={`flex items-center gap-1.5 sm:gap-2 rounded-2xl bg-black/80 border border-white/15 backdrop-blur-xl shadow-xl ${
              isShortLandscape ? 'px-2 py-1' : 'px-2.5 py-1.5'
            }`}
          >
            {/* Compact Previous Button */}
            <button
              type="button"
              onClick={() => turnLeft(true)}
              disabled={flippedCount === 0}
              className={`min-h-[44px] min-w-[44px] px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-sans font-bold uppercase tracking-[0.06em] border transition-colors whitespace-nowrap shrink-0 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] ${
                flippedCount === 0
                  ? 'opacity-35 border-white/15 text-white/50 cursor-not-allowed'
                  : 'border-white/25 bg-white/12 hover:bg-[#B8C5A8] text-[#faf7f2] hover:text-[#1a2216] cursor-pointer'
              }`}
              aria-label={t('Página anterior', 'Previous page')}
            >
              <ChevronLeft size={16} aria-hidden="true" />
              <span className="hidden md:inline">{t('Anterior', 'Prev')}</span>
            </button>

            {/* Spread Numeric Indicator + Index Trigger */}
            <button
              type="button"
              onClick={() => {
                markInteracted();
                setIsIndexOpen((prev) => !prev);
              }}
              aria-expanded={isIndexOpen}
              aria-label={t('Abrir índice de páginas', 'Open page index')}
              className="min-h-[44px] px-3.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 flex items-center gap-2 text-xs font-mono tabular-nums text-[#faf7f2] cursor-pointer transition-colors whitespace-nowrap shrink-0 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8]"
            >
              <List size={14} className="text-[#B8C5A8] shrink-0" aria-hidden="true" />
              <span className="font-bold whitespace-nowrap">
                {String(flippedCount + 1).padStart(2, '0')} / {String(totalLeaves + 1).padStart(2, '0')}
              </span>
            </button>

            {/* Direct Spread Jump Dots (Hidden on very short landscape to save width) */}
            {!isShortLandscape && (
              <div className="hidden sm:flex items-center gap-0.5 px-1" role="group" aria-label={t('Saltar a doble página', 'Jump to spread')}>
                {desktopSpreadOptions.map((opt) => {
                  const active = opt.spreadIndex === flippedCount;
                  return (
                    <button
                      key={opt.spreadIndex}
                      type="button"
                      onClick={() => jumpToSpread(opt.spreadIndex)}
                      className="min-h-[44px] min-w-[24px] flex items-center justify-center cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] rounded-lg"
                      aria-label={`${t('Ir a', 'Go to')} ${t(opt.labelEs, opt.labelEn)}`}
                      aria-current={active ? 'page' : undefined}
                      title={t(opt.labelEs, opt.labelEn)}
                    >
                      <span
                        className={`block transition-all duration-200 ${
                          active
                            ? 'w-5 h-2 rounded-full bg-[#B8C5A8] shadow-[0_0_8px_rgba(184,197,168,0.65)]'
                            : 'w-2 h-2 rounded-full bg-white/35 hover:bg-white/75'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Compact Next Button */}
            <button
              type="button"
              onClick={() => turnRight(true)}
              disabled={flippedCount >= totalLeaves}
              className={`min-h-[44px] min-w-[44px] px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-sans font-bold uppercase tracking-[0.06em] border transition-colors whitespace-nowrap shrink-0 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] ${
                flippedCount >= totalLeaves
                  ? 'opacity-35 border-white/15 text-white/50 cursor-not-allowed'
                  : 'border-white/25 bg-white/12 hover:bg-[#B8C5A8] text-[#faf7f2] hover:text-[#1a2216] cursor-pointer'
              }`}
              aria-label={t('Página siguiente', 'Next page')}
            >
              <span className="hidden md:inline">{t('Siguiente', 'Next')}</span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>

          {/* First-Time Onboarding Hint (auto-dismisses after first interaction) */}
          <AnimatePresence>
            {!hasInteracted && !isShortLandscape && (
              <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25 }}
                className="text-xs font-sans font-medium tracking-wide text-[#B8C5A8]/85 text-center pointer-events-none select-none"
              >
                {t(
                  'Usa las flechas o desliza para pasar página · Haz clic en el arte para ampliar',
                  'Use arrows or swipe to turn pages · Click artwork to zoom'
                )}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
      )}
    </motion.div>
  );
};

export default Sketchbook;
