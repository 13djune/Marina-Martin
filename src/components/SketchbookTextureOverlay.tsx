import React from 'react';

export type PaperTextureType =
  | 'laid'        // Papel verjurado: finas líneas horizontales
  | 'watercolor'  // Papel de acuarela: viñeta suave de algodón
  | 'vellum'      // Papel vitela: brillo sedoso
  | 'woven'       // Papel tejido de lino: trama cruzada sutil
  | 'botanical'   // Papel artesanal: calidez natural
  | 'rag'         // Papel de trapo de archivo: halo cálido
  | 'parchment';  // Pergamino fino: pátina clásica

interface SketchbookTextureOverlayProps {
  type?: PaperTextureType;
  opacity?: number;
  className?: string;
  seed?: number;
}

// Pre-encoded lightweight base64 SVG fine paper fiber noise tile.
// Rendered as a static tiled background image (no runtime filter thrashing, 60fps safe, zero artwork tint).
const PAPER_NOISE_DATA_URI =
  "url(\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxMjAnIGhlaWdodD0nMTIwJz48ZmlsdGVyIGlkPSduJz48ZmVUdXJidWxlbmNlIHR5cGU9J2ZyYWN0YWxOb2lzZScgYmFzZUZyZXF1ZW5jeT0nMC44NScgbnVtT2N0YXZlcz0nMicgc3RpdGNoVGlsZXM9J3N0aXRjaCcvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPScxMjAnIGhlaWdodD0nMTIwJyBmaWx0ZXI9J3VybCgjbiknIG9wYWNpdHk9JzAuNTUnLz48L3N2Zz4=\")";

/**
 * Superposiciones táctiles ultraligeras para las hojas del cuaderno:
 * - Grano fino de papel SVG en base64 con opacidad muy sutil (pointer-events: none)
 * - Patina editorial CSS (verjurado, lino, vitela, algodón) sin comprometer el color del arte.
 */
export const SketchbookTextureOverlay: React.FC<SketchbookTextureOverlayProps> = React.memo(({
  type = 'rag',
  opacity,
  className = '',
}) => {
  const defaultOpacity =
    type === 'watercolor' ? 0.34 :
    type === 'laid' ? 0.28 :
    type === 'vellum' ? 0.28 :
    type === 'woven' ? 0.24 :
    type === 'botanical' ? 0.30 :
    type === 'parchment' ? 0.36 : 0.28;

  const currentOpacity = opacity !== undefined ? Math.min(opacity * 5, 0.42) : defaultOpacity;

  const backgroundStyle: React.CSSProperties = (() => {
    switch (type) {
      case 'laid':
        return {
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0px, transparent 13px, rgba(140, 115, 85, 0.13) 13px, rgba(140, 115, 85, 0.13) 14px)',
        };
      case 'woven':
        return {
          backgroundImage:
            'repeating-linear-gradient(to right, transparent 0px, transparent 17px, rgba(153, 131, 105, 0.08) 17px, rgba(153, 131, 105, 0.08) 18px), repeating-linear-gradient(to bottom, transparent 0px, transparent 17px, rgba(153, 131, 105, 0.08) 17px, rgba(153, 131, 105, 0.08) 18px)',
        };
      case 'vellum':
        return {
          backgroundImage:
            'linear-gradient(135deg, rgba(247, 241, 228, 0.32) 0%, transparent 50%, rgba(237, 220, 196, 0.25) 100%)',
        };
      case 'parchment':
        return {
          backgroundImage:
            'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(217, 195, 158, 0.24) 100%)',
        };
      case 'watercolor':
      case 'botanical':
      case 'rag':
      default:
        return {
          backgroundImage:
            'radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(207, 182, 141, 0.20) 100%)',
        };
    }
  })();

  return (
    <>
      {/* Subtle tonal paper patina */}
      <div
        className={`absolute inset-0 pointer-events-none select-none overflow-hidden z-[4] ${className}`}
        style={{
          opacity: currentOpacity,
          ...backgroundStyle,
        }}
        aria-hidden="true"
      />
      {/* Ultra-light base64 SVG tactile paper grain (never tints artwork) */}
      <div
        className="absolute inset-0 pointer-events-none select-none overflow-hidden z-[4]"
        style={{
          backgroundImage: PAPER_NOISE_DATA_URI,
          backgroundRepeat: 'repeat',
          backgroundSize: '120px 120px',
          opacity: 0.045,
        }}
        aria-hidden="true"
      />
    </>
  );
});

SketchbookTextureOverlay.displayName = 'SketchbookTextureOverlay';

export default SketchbookTextureOverlay;
