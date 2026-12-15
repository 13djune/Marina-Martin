import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  X, 
  BookOpen
} from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { getOptimizedImageUrl } from '../utils/imageOptimizer';
import { useFocusTrap } from '../utils/useFocusTrap';

interface ArtworkZoomModalProps {
  imageUrl: string;
  titleEs: string;
  titleEn: string;
  sketchbookVol?: string;
  year?: string | number;
  accentColor?: string;
  onClose: () => void;
}

export const ArtworkZoomModal: React.FC<ArtworkZoomModalProps> = ({
  imageUrl,
  titleEs,
  titleEn,
  sketchbookVol,
  year,
  accentColor = '#B8C5A8',
  onClose,
}) => {
  const { t } = useLanguage();
  const [scale, setScale] = useState<number>(1);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const hasDraggedRef = useRef<boolean>(false);
  const lastTapRef = useRef<number>(0);

  useFocusTrap(modalRef, true);

  // Safe close that strictly stops propagation and stays in sketchbook
  const handleSafeClose = useCallback((e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setScale(1);
    setPosition({ x: 0, y: 0 });
    onClose();
  }, [onClose]);

  // Zoom helpers with clamping
  const zoomIn = useCallback(() => {
    setScale((prev) => Math.min(4.5, +(prev + 0.5).toFixed(1)));
  }, []);

  const zoomOut = useCallback(() => {
    setScale((prev) => {
      const next = Math.max(1, +(prev - 0.5).toFixed(1));
      if (next === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return next;
    });
  }, []);

  const resetZoom = useCallback(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  // Keyboard navigation (+, -, 0, Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.preventDefault();
        handleSafeClose();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomIn();
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        zoomOut();
      } else if (e.key === '0' || e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        resetZoom();
      }
    };
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [handleSafeClose, zoomIn, zoomOut, resetZoom]);

  // Mouse wheel zoom
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.deltaY < 0) {
        setScale((prev) => Math.min(4.5, +(prev + 0.25).toFixed(2)));
      } else {
        setScale((prev) => {
          const next = Math.max(1, +(prev - 0.25).toFixed(2));
          if (next === 1) setPosition({ x: 0, y: 0 });
          return next;
        });
      }
    };

    container.addEventListener('wheel', onWheel, { passive: false });
    return () => container.removeEventListener('wheel', onWheel);
  }, []);

  // Double click to toggle zoom (1x <-> 2.5x)
  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (scale > 1.05) {
      resetZoom();
    } else {
      setScale(2.5);
    }
  };

  // Mouse drag pan when zoomed in
  const handleMouseDown = (e: React.MouseEvent) => {
    hasDraggedRef.current = false;
    dragOriginRef.current = { x: e.clientX, y: e.clientY };
    if (scale <= 1) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || scale <= 1) return;
    if (
      Math.hypot(
        e.clientX - dragOriginRef.current.x,
        e.clientY - dragOriginRef.current.y
      ) > 5
    ) {
      hasDraggedRef.current = true;
    }
    const maxBound = (scale - 1) * 450;
    const newX = e.clientX - dragStartRef.current.x;
    const newY = e.clientY - dragStartRef.current.y;
    setPosition({
      x: Math.max(-maxBound, Math.min(maxBound, newX)),
      y: Math.max(-maxBound, Math.min(maxBound, newY)),
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch handlers for mobile pinch & pan
  const touchStartDistRef = useRef<number | null>(null);
  const touchStartScaleRef = useRef<number>(1);
  const touchStartPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      // Pinch to zoom start
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      touchStartDistRef.current = dist;
      touchStartScaleRef.current = scale;
    } else if (e.touches.length === 1 && scale > 1) {
      // Single finger drag pan start
      touchStartPosRef.current = {
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      };
      hasDraggedRef.current = false;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && touchStartDistRef.current !== null) {
      // Pinching
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const ratio = dist / touchStartDistRef.current;
      const newScale = Math.max(1, Math.min(4.5, +(touchStartScaleRef.current * ratio).toFixed(2)));
      setScale(newScale);
      if (newScale === 1) setPosition({ x: 0, y: 0 });
    } else if (e.touches.length === 1 && scale > 1) {
      // Panning
      hasDraggedRef.current = true;
      const maxBound = (scale - 1) * 450;
      const newX = e.touches[0].clientX - touchStartPosRef.current.x;
      const newY = e.touches[0].clientY - touchStartPosRef.current.y;
      setPosition({
        x: Math.max(-maxBound, Math.min(maxBound, newX)),
        y: Math.max(-maxBound, Math.min(maxBound, newY)),
      });
    }
  };

  const handleTouchEnd = () => {
    touchStartDistRef.current = null;
  };

  const handleImageTouchEnd = (e: React.TouchEvent) => {
    if (e.changedTouches.length !== 1 || hasDraggedRef.current) return;
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      e.stopPropagation();
      if (scale > 1.05) {
        resetZoom();
      } else {
        setScale(2.5);
      }
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

  // Clicking anywhere on the dark backdrop outside the photo closes the zoom view
  const handleBackdropClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasDraggedRef.current) {
      hasDraggedRef.current = false;
      return;
    }
    handleSafeClose(e);
  };

  const zoomPercent = Math.round(scale * 100);

  return (
    <motion.div
      ref={modalRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`${t("Lámina ampliada:", "Enlarged artwork:")} ${t(titleEs, titleEn)}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 h-[100dvh] z-[95] bg-black/97 flex flex-col justify-between overflow-hidden select-none"
      onClick={handleBackdropClick}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {`${t("Nivel de zoom", "Zoom level")} ${zoomPercent}%`}
      </div>
      {/* Top Floating Control Bar */}
      <header 
        className="modal-header-compact relative z-50 w-full pl-[max(env(safe-area-inset-left),1rem)] pr-[max(env(safe-area-inset-right),1rem)] sm:px-6 py-2.5 sm:py-3 pt-[max(env(safe-area-inset-top),0.65rem)] flex items-center justify-between gap-2 border-b border-white/10 bg-black/85 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Project title & metadata info */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center text-vampire-red shrink-0">
            <BookOpen size={16} style={{ color: accentColor }} />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-mono tracking-widest text-bone-muted uppercase truncate">
              {sketchbookVol || t('ARCHIVADO', 'ARCHIVED')}
            </span>
            <h3 className="text-xs sm:text-sm font-serif italic font-bold text-bone truncate max-w-[46vw] sm:max-w-md">
              {t(titleEs, titleEn)}
            </h3>
          </div>
        </div>

        {/* Right: The SINGLE close button for the entire screen (Min 44x44px for WCAG AAA) */}
        <button
          type="button"
          onClick={handleSafeClose}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-full border border-white/20 bg-black/70 hover:bg-vampire-red hover:border-vampire-red text-bone hover:text-black transition-all cursor-pointer shadow-xl active:scale-95 group shrink-0 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vampire-red focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          aria-label={t("Cerrar y volver al cuaderno", "Close and return to sketchbook")}
          title={t("Cerrar y volver al cuaderno (Esc)", "Close and return to sketchbook (Esc)")}
        >
          <X size={18} className="group-hover:rotate-90 transition-transform duration-200" aria-hidden="true" />
          <span className="text-xs font-sans font-bold uppercase tracking-[0.08em] hidden sm:inline">
            {t("Volver al cuaderno", "Return to sketchbook")}
          </span>
        </button>
      </header>

      {/* Main Interactive Zoom Stage — clicking dark area around photo closes modal */}
      <main 
        ref={containerRef}
        className="relative flex-1 min-h-0 w-full flex items-center justify-center p-3 sm:p-6 md:p-8 overflow-hidden touch-none"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        style={{
          cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'pointer',
        }}
        onClick={handleBackdropClick}
      >
        <div 
          className="relative max-w-full max-h-full flex items-center justify-center"
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={handleDoubleClick}
          onTouchEnd={handleImageTouchEnd}
          style={{
            cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in',
          }}
        >
          <motion.div
            animate={{
              scale: scale,
              x: position.x,
              y: position.y,
            }}
            transition={{
              scale: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
              x: isDragging ? { duration: 0 } : { duration: 0.22 },
              y: isDragging ? { duration: 0 } : { duration: 0.22 },
            }}
            className="zoom-stage-img relative flex items-center justify-center rounded-2xl overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.92)] max-w-[94vw] max-h-[76dvh]"
          >
            <img 
              src={getOptimizedImageUrl(imageUrl, 2400, 88)} 
              alt={`${t("Lámina ampliada:", "Enlarged artwork:")} ${t(titleEs, titleEn)}`} 
              loading="eager"
              decoding="async"
              className="zoom-stage-img block w-auto h-auto max-w-[94vw] max-h-[76dvh] rounded-2xl bg-[#fdfbf7] object-contain pointer-events-none select-none"
              draggable={false}
            />
          </motion.div>
        </div>
      </main>

      {/* Bottom Floating Control Bar with Zoom Buttons & Hint */}
      <footer 
        className="modal-footer-compact relative z-50 w-full pl-[max(env(safe-area-inset-left),1rem)] pr-[max(env(safe-area-inset-right),1rem)] sm:px-6 pt-2.5 pb-[max(env(safe-area-inset-bottom),0.75rem)] flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-2 sm:gap-3 border-t border-white/10 bg-black/80 backdrop-blur-xl shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Interaction Hint */}
        <div className="zoom-hint-text text-[11px] sm:text-xs font-sans font-medium text-bone-muted text-center sm:text-left flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-vampire-red animate-pulse shrink-0" aria-hidden="true" />
          <span>
            {scale > 1
              ? t("Arrastra para mover la lámina · Clic en lo negro o Esc para volver", "Drag to pan image · Click dark backdrop or Esc to return")
              : t("Pellizca, usa la rueda o doble toque para zoom · Clic fuera o Esc para salir", "Pinch, scroll or double tap to zoom · Click outside or Esc to close")
            }
          </span>
        </div>

        {/* Floating Zoom Action Toolbar (All buttons minimum 44x44px for WCAG AAA) */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#181d19]/95 border border-white/20 shadow-2xl backdrop-blur-md">
          {/* Zoom Out */}
          <button
            type="button"
            onClick={zoomOut}
            disabled={scale <= 1}
            className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vampire-red ${
              scale <= 1 
                ? 'opacity-30 border-white/5 text-bone-muted/40 cursor-not-allowed' 
                : 'border-white/20 bg-white/5 hover:bg-white/15 text-bone cursor-pointer active:scale-95'
            }`}
            title={t("Reducir zoom (-)", "Zoom out (-)")}
            aria-label={t("Reducir zoom", "Zoom out")}
          >
            <ZoomOut size={18} aria-hidden="true" />
          </button>

          {/* Current Zoom Percentage Pill */}
          <button
            type="button"
            onClick={resetZoom}
            className="px-3.5 h-11 rounded-xl border border-white/20 bg-black/70 hover:bg-white/10 text-bone text-xs font-mono tabular-nums font-bold flex items-center justify-center transition-all cursor-pointer min-w-[76px] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vampire-red"
            title={t("Restablecer zoom al 100% (0)", "Reset zoom to 100% (0)")}
            aria-label={`${t("Nivel de zoom actual:", "Current zoom level:")} ${zoomPercent}%. ${t("Haz clic para restablecer.", "Click to reset.")}`}
          >
            {zoomPercent}%
          </button>

          {/* Zoom In */}
          <button
            type="button"
            onClick={zoomIn}
            disabled={scale >= 4.5}
            className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vampire-red ${
              scale >= 4.5 
                ? 'opacity-30 border-white/5 text-bone-muted/40 cursor-not-allowed' 
                : 'border-white/20 bg-white/5 hover:bg-vampire-red hover:border-vampire-red text-bone hover:text-black cursor-pointer active:scale-95'
            }`}
            title={t("Aumentar zoom (+)", "Zoom in (+)")}
            aria-label={t("Aumentar zoom", "Zoom in")}
          >
            <ZoomIn size={18} aria-hidden="true" />
          </button>

          {/* Reset View */}
          <button
            type="button"
            onClick={resetZoom}
            disabled={scale === 1 && position.x === 0 && position.y === 0}
            className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vampire-red ${
              scale === 1 && position.x === 0 && position.y === 0
                ? 'opacity-30 border-white/5 text-bone-muted/40 cursor-not-allowed'
                : 'border-white/20 bg-white/5 hover:bg-white/15 text-bone cursor-pointer active:scale-95'
            }`}
            title={t("Restablecer encuadre original", "Reset view")}
            aria-label={t("Restablecer encuadre original", "Reset view")}
          >
            <RotateCcw size={17} aria-hidden="true" />
          </button>
        </div>
      </footer>
    </motion.div>
  );
};

export default ArtworkZoomModal;
