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

/**
 * Superposiciones ligeras 100% CSS para las hojas del cuaderno.
 * Sin filtros SVG feTurbulence ni mix-blend-mode pesado para mantener 60fps estables
 * dentro del espacio 3D preserve-3d.
 */
export const SketchbookTextureOverlay: React.FC<SketchbookTextureOverlayProps> = React.memo(({
  type = 'rag',
  opacity,
  className = '',
}) => {
  const defaultOpacity =
    type === 'watercolor' ? 0.35 :
    type === 'laid' ? 0.28 :
    type === 'vellum' ? 0.3 :
    type === 'woven' ? 0.25 :
    type === 'botanical' ? 0.32 :
    type === 'parchment' ? 0.38 : 0.3;

  const currentOpacity = opacity !== undefined ? Math.min(opacity * 5, 0.45) : defaultOpacity;

  const backgroundStyle: React.CSSProperties = (() => {
    switch (type) {
      case 'laid':
        return {
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0px, transparent 13px, rgba(140, 115, 85, 0.14) 13px, rgba(140, 115, 85, 0.14) 14px)',
        };
      case 'woven':
        return {
          backgroundImage:
            'repeating-linear-gradient(to right, transparent 0px, transparent 17px, rgba(153, 131, 105, 0.08) 17px, rgba(153, 131, 105, 0.08) 18px), repeating-linear-gradient(to bottom, transparent 0px, transparent 17px, rgba(153, 131, 105, 0.08) 17px, rgba(153, 131, 105, 0.08) 18px)',
        };
      case 'vellum':
        return {
          backgroundImage:
            'linear-gradient(135deg, rgba(247, 241, 228, 0.35) 0%, transparent 50%, rgba(237, 220, 196, 0.28) 100%)',
        };
      case 'parchment':
        return {
          backgroundImage:
            'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(217, 195, 158, 0.26) 100%)',
        };
      case 'watercolor':
      case 'botanical':
      case 'rag':
      default:
        return {
          backgroundImage:
            'radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(207, 182, 141, 0.22) 100%)',
        };
    }
  })();

  return (
    <div
      className={`absolute inset-0 pointer-events-none select-none overflow-hidden z-[4] ${className}`}
      style={{
        opacity: currentOpacity,
        ...backgroundStyle,
      }}
      aria-hidden="true"
    />
  );
});

SketchbookTextureOverlay.displayName = 'SketchbookTextureOverlay';

export default SketchbookTextureOverlay;
