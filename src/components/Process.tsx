import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useLanguage } from '../LanguageContext';

interface ProcessStep {
  number: string;
  titleEs: string;
  titleEn: string;
  descEs: React.ReactNode;
  descEn: React.ReactNode;
}

const processSteps: ProcessStep[] = [
  {
    number: '01',
    titleEs: 'Investigación',
    titleEn: 'Research',
    descEs: (
      <>
        Análisis del <strong className="text-[#faf7f2] font-semibold">briefing</strong> y recopilación de{' '}
        <strong className="text-[#faf7f2] font-semibold">referencias clave</strong>.
      </>
    ),
    descEn: (
      <>
        <strong className="text-[#faf7f2] font-semibold">Brief analysis</strong> and gathering of{' '}
        <strong className="text-[#faf7f2] font-semibold">key references</strong>.
      </>
    ),
  },
  {
    number: '02',
    titleEs: 'Concepto & Silueta',
    titleEn: 'Concept & Silhouette',
    descEs: (
      <>
        Exploración rápida de <strong className="text-[#faf7f2] font-semibold">siluetas y composición</strong>.
      </>
    ),
    descEn: (
      <>
        Rapid exploration of <strong className="text-[#faf7f2] font-semibold">silhouettes and composition</strong>.
      </>
    ),
  },
  {
    number: '03',
    titleEs: 'Color & Luz',
    titleEn: 'Color & Light',
    descEs: (
      <>
        Pintura con <strong className="text-[#faf7f2] font-semibold">iluminación cinematográfica</strong> y texturas.
      </>
    ),
    descEn: (
      <>
        Painting with <strong className="text-[#faf7f2] font-semibold">cinematic lighting</strong> and textures.
      </>
    ),
  },
  {
    number: '04',
    titleEs: 'Feedback & Ajustes',
    titleEn: 'Feedback & Iteration',
    descEs: (
      <>
        <strong className="text-[#faf7f2] font-semibold">Iteración ágil</strong> con dirección de arte.
      </>
    ),
    descEn: (
      <>
        <strong className="text-[#faf7f2] font-semibold">Agile iteration</strong> with art direction.
      </>
    ),
  },
  {
    number: '05',
    titleEs: 'Entrega Final',
    titleEn: 'Final Delivery',
    descEs: (
      <>
        Archivos maestros y <strong className="text-[#faf7f2] font-semibold">fichas técnicas listas para producción</strong>.
      </>
    ),
    descEn: (
      <>
        Master assets and <strong className="text-[#faf7f2] font-semibold">production-ready model sheets</strong>.
      </>
    ),
  },
];

export default function Process() {
  const { t } = useLanguage();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const desktopPanelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const mobileTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeStep = processSteps[activeIndex];

  const handleKeyDown = useCallback(
    (
      e: React.KeyboardEvent<HTMLButtonElement>,
      idx: number,
      refs: React.MutableRefObject<(HTMLButtonElement | null)[]>
    ) => {
      let nextIdx: number | null = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        nextIdx = (idx + 1) % processSteps.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        nextIdx = (idx - 1 + processSteps.length) % processSteps.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = processSteps.length - 1;
      }

      if (nextIdx !== null) {
        e.preventDefault();
        setActiveIndex(nextIdx);
        refs.current[nextIdx]?.focus();
      }
    },
    []
  );

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="process-section py-12 sm:py-16 lg:py-20 pb-20 sm:pb-24 pl-[max(var(--safe-left),var(--container-px))] pr-[max(var(--safe-right),var(--container-px))] overflow-x-clip relative z-10 text-[#faf7f2]"
    >
      <div className="container-fluid relative z-10 max-w-5xl mx-auto md:pr-10 xl:pr-0">
        {/* Compact Single-Strip Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 md:gap-8 mb-6 sm:mb-8">
          <div>
            <p className="text-xs font-sans uppercase tracking-[0.2em] text-[#DFC7A7] font-bold mb-1.5">
              {t('Metodología & Pipeline', 'Pipeline & Methodology')}
            </p>
            <h2
              id="process-heading"
              className="text-[clamp(1.6rem,2.8vw,2.35rem)] leading-[1.1] font-serif font-bold italic tracking-tight text-[#faf7f2]"
            >
              {t('Proceso de Diseño', 'Design Process')}
            </h2>
          </div>

          <p className="text-xs sm:text-sm font-body text-[#ead8de]/90 font-normal leading-relaxed max-w-md md:text-right">
            {t(
              <>
                Un <strong className="text-[#faf7f2] font-semibold">puente estructurado</strong> entre la{' '}
                <strong className="text-[#faf7f2] font-semibold">concepción artística</strong> y la{' '}
                <strong className="text-[#faf7f2] font-semibold">viabilidad técnica</strong> para{' '}
                <strong className="text-[#faf7f2] font-semibold">cine, animación y videojuegos</strong>.
              </>,
              <>
                A <strong className="text-[#faf7f2] font-semibold">structured bridge</strong> between{' '}
                <strong className="text-[#faf7f2] font-semibold">artistic conception</strong> and{' '}
                <strong className="text-[#faf7f2] font-semibold">technical feasibility</strong> for{' '}
                <strong className="text-[#faf7f2] font-semibold">cinema, animation, and video games</strong>.
              </>
            )}
          </p>
        </div>

        {/* ================================================================= */}
        {/* DESKTOP (md+): Compact 5-Panel Horizontal Accordion (230–250px)   */}
        {/* ================================================================= */}
        <div
          role="tablist"
          aria-label={t('Fases del proceso de diseño', 'Design process phases')}
          className="hidden md:flex gap-2 h-[230px] lg:h-[250px] w-full"
        >
          {processSteps.map((step, idx) => {
            const isActive = idx === activeIndex;

            return (
              <button
                key={step.number}
                ref={(el) => {
                  desktopPanelRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveIndex(idx)}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setActiveIndex(idx);
                }}
                onKeyDown={(e) => handleKeyDown(e, idx, desktopPanelRefs)}
                style={{
                  flex: isActive ? '2.5 1 0%' : '0.8 1 0%',
                  transition: prefersReducedMotion
                    ? 'none'
                    : 'flex 0.45s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.3s ease, border-color 0.3s ease',
                }}
                className={`relative min-w-0 h-full rounded-2xl border backdrop-blur-[8px] overflow-hidden text-left cursor-pointer flex flex-col justify-between p-5 lg:p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC7A7] ${
                  isActive
                    ? 'bg-[#2a151c]/88 border-[rgba(255,245,235,0.24)] shadow-[0_18px_42px_rgba(16,7,10,0.45)]'
                    : 'bg-[#1f0f15]/68 border-[rgba(255,245,235,0.12)] hover:bg-[#251219]/80 hover:border-[rgba(255,245,235,0.2)]'
                }`}
              >
                {/* Subtle radial highlight strictly inside the active panel */}
                <div
                  className={`absolute inset-0 pointer-events-none transition-opacity duration-400 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{
                    background:
                      'radial-gradient(circle at 18% 20%, rgba(235, 214, 188, 0.12) 0%, rgba(112, 62, 76, 0.14) 45%, transparent 72%)',
                  }}
                  aria-hidden="true"
                />

                {/* Top: Editorial Numeral (GPU scale instead of font-size reflow) */}
                <span
                  className={`relative z-10 inline-block origin-top-left font-serif font-light tabular-nums leading-none tracking-tight text-[clamp(1.9rem,2.6vw,2.6rem)] text-[#ebd7be] transition-[transform,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] select-none ${
                    isActive
                      ? 'scale-100 opacity-95'
                      : 'scale-[0.74] opacity-35'
                  }`}
                >
                  {step.number}
                </span>

                {/* Bottom: Title + Smooth Grid-Rows Description Reveal (zero reflow jitter) */}
                <div className="relative z-10 min-w-0">
                  <h3
                    className={`origin-bottom-left font-serif italic font-bold leading-snug text-base lg:text-[1.28rem] transition-[transform,opacity,color] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? 'scale-100 text-[#faf7f2] opacity-100'
                        : 'scale-[0.86] text-[#eedbe1] opacity-55'
                    }`}
                  >
                    {t(step.titleEs, step.titleEn)}
                  </h3>

                  <div
                    className={`grid transition-[grid-template-rows,opacity,margin] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? 'grid-rows-[1fr] opacity-100 mt-2.5'
                        : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'
                    }`}
                    aria-hidden={!isActive}
                  >
                    <div className="overflow-hidden">
                      <p className="text-xs lg:text-sm font-body font-normal text-[#ead8de] leading-relaxed max-w-[38ch]">
                        {t(step.descEs, step.descEn)}
                      </p>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* ================================================================= */}
        {/* MOBILE (< 768px): Ultra-Compact 5 Number Tabs + Single Card       */}
        {/* ================================================================= */}
        <div className="md:hidden">
          <div
            role="tablist"
            aria-label={t('Fases del proceso de diseño', 'Design process phases')}
            className="grid grid-cols-5 gap-2 mb-3"
          >
            {processSteps.map((step, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={step.number}
                  ref={(el) => {
                    mobileTabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`process-mobile-tab-${step.number}`}
                  aria-selected={isActive}
                  aria-controls="process-mobile-panel"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx, mobileTabRefs)}
                  className={`min-h-[44px] min-w-[44px] rounded-xl font-mono text-xs tabular-nums tracking-wider transition-colors duration-200 cursor-pointer touch-manipulation border backdrop-blur-[8px] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC7A7] ${
                    isActive
                      ? 'bg-[#2c161e]/92 border-[rgba(255,245,235,0.32)] text-[#f5e7d2] font-bold shadow-md'
                      : 'bg-[#1f0f15]/65 border-[rgba(255,245,235,0.12)] text-[#d9c4cb]/70 font-medium'
                  }`}
                >
                  {step.number}
                </button>
              );
            })}
          </div>

          <div
            id="process-mobile-panel"
            role="tabpanel"
            aria-labelledby={`process-mobile-tab-${activeStep.number}`}
            className="relative rounded-2xl border border-[rgba(255,245,235,0.16)] bg-[#28141b]/85 backdrop-blur-[8px] p-5 min-h-[146px] flex flex-col justify-center overflow-hidden shadow-[0_16px_36px_rgba(16,7,10,0.42)]"
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 15% 20%, rgba(235, 214, 188, 0.11) 0%, transparent 68%)',
              }}
              aria-hidden="true"
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep.number}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: 'easeOut' }}
                className="relative z-10"
              >
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="font-serif font-light tabular-nums text-2xl leading-none text-[#ebd7be]">
                    {activeStep.number}
                  </span>
                  <h3 className="font-serif font-bold italic text-lg leading-snug text-[#faf7f2]">
                    {t(activeStep.titleEs, activeStep.titleEn)}
                  </h3>
                </div>
                <p className="text-sm font-body font-normal text-[#ead8de] leading-relaxed">
                  {t(activeStep.descEs, activeStep.descEn)}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
