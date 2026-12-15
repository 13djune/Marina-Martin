import { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, [role="button"], .cursor-pointer';

/**
 * Zero-React-rerender GPU-accelerated Custom Cursor.
 * - Updates transforms strictly via DOM refs (never overwritten by React re-renders).
 * - Uses delta-time-normalized exponential smoothing for identical feel on 60Hz–144Hz displays.
 * - Automatically pauses requestAnimationFrame when idle to consume 0% CPU.
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const starPathRef = useRef<SVGPathElement>(null);
  const auraCircleRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const dotEl = dotRef.current;
    const trailEl = trailRef.current;
    if (!dotEl || !trailEl) return;

    let mouseX = -100;
    let mouseY = -100;
    let trailX = -100;
    let trailY = -100;
    let isVisible = false;
    let isHovering = false;
    let isClicking = false;
    let rafId: number | null = null;
    let lastTime = 0;

    const applyVisualState = () => {
      const opacity = isVisible ? '1' : '0';
      dotEl.style.opacity = opacity;
      trailEl.style.opacity = isVisible ? (isHovering ? '0.92' : '0.7') : '0';

      if (starPathRef.current) {
        starPathRef.current.setAttribute('fill', isHovering ? '#ffffff' : '#B8C5A8');
      }
      if (auraCircleRef.current) {
        auraCircleRef.current.setAttribute('fill-opacity', isHovering ? '0.45' : '0.26');
      }

      trailEl.dataset.hover = isHovering ? 'true' : 'false';
      dotEl.dataset.hover = isHovering ? 'true' : 'false';
    };

    const tick = (now: number) => {
      rafId = null;
      if (!isVisible) return;

      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;

      // Frame-rate independent exponential smoothing
      const followRate = isHovering ? 22 : 15;
      const alpha = 1 - Math.exp(-followRate * dt);
      trailX += (mouseX - trailX) * alpha;
      trailY += (mouseY - trailY) * alpha;

      const clickScale = isClicking ? 0.86 : 1;
      const dotScale = (isHovering ? 1.18 : 1) * clickScale;
      const trailScale = (isHovering ? 1.45 : 1) * clickScale;

      dotEl.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${dotScale})`;
      trailEl.style.transform = `translate3d(${trailX.toFixed(2)}px, ${trailY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${trailScale})`;

      // Keep running only while trail is still catching up
      const distSq = (mouseX - trailX) ** 2 + (mouseY - trailY) ** 2;
      if (distSq > 0.08) {
        rafId = requestAnimationFrame(tick);
      } else {
        // Snap cleanly to final rest position and sleep until next mousemove
        trailX = mouseX;
        trailY = mouseY;
        trailEl.style.transform = `translate3d(${trailX}px, ${trailY}px, 0) translate(-50%, -50%) scale(${trailScale})`;
        lastTime = 0;
      }
    };

    const scheduleTick = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!isVisible) {
        isVisible = true;
        trailX = mouseX;
        trailY = mouseY;
        applyVisualState();
      }

      // Immediate zero-latency inner dot update directly in pointermove
      const clickScale = isClicking ? 0.86 : 1;
      const dotScale = (isHovering ? 1.18 : 1) * clickScale;
      dotEl.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${dotScale})`;

      scheduleTick();
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const target = e.target as Element | null;
      const nextHover = Boolean(target && target.closest(INTERACTIVE_SELECTOR));
      if (nextHover !== isHovering) {
        isHovering = nextHover;
        applyVisualState();
        scheduleTick();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      isClicking = true;
      scheduleTick();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      isClicking = false;
      scheduleTick();
    };

    const onMouseLeave = () => {
      isVisible = false;
      applyVisualState();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerover', onPointerOver, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerover', onPointerOver);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Inner Core Luminous Flare — GPU-only transform, no filter drop-shadow thrashing */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 pointer-events-none z-[120] hidden [@media(hover:hover)_and_(pointer:fine)]:block will-change-transform opacity-0 transition-opacity duration-150"
        aria-hidden="true"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="cursor-core-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="45%" stopColor="#B8C5A8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#B8C5A8" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle ref={auraCircleRef} cx="12" cy="12" r="9.5" fill="url(#cursor-core-glow)" fillOpacity="0.26" />
          <path
            ref={starPathRef}
            d="M12 1.5 Q12 12 1.5 12 Q12 12 12 22.5 Q12 12 22.5 12 Q12 12 12 1.5 Z"
            fill="#B8C5A8"
          />
          <path
            d="M12 5 Q12 12 5 12 Q12 12 12 19 Q12 12 19 12 Q12 12 12 5 Z"
            fill="#ffffff"
            fillOpacity="0.45"
            transform="rotate(45 12 12)"
          />
          <circle cx="12" cy="12" r="1.8" fill="#ffffff" />
        </svg>
      </div>

      {/* Outer Ring — lightweight border/background only (zero backdrop-blur) */}
      <div
        ref={trailRef}
        className="fixed top-0 left-0 pointer-events-none z-[119] hidden [@media(hover:hover)_and_(pointer:fine)]:block will-change-transform opacity-0 w-9 h-9 rounded-full border border-[#B8C5A8]/65 data-[hover=true]:border-[#B8C5A8] data-[hover=true]:bg-[#B8C5A8]/15 transition-[opacity,background-color,border-color] duration-150"
        aria-hidden="true"
      />
    </>
  );
}
