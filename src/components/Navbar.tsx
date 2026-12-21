import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, ArrowRight, Download, Sparkles, X } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { downloadCV } from '../utils/downloadHelpers';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { lang, toggleLang, t } = useLanguage();

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrolled = window.scrollY > 40;
          setIsScrolled((prev) => (prev !== scrolled ? scrolled : prev));
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll (with scrollbar-width compensation + Lenis sync) and listen for Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    const lenis = (window as any).lenis;

    if (isMobileMenuOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      }
      document.body.style.overflow = 'hidden';
      if (lenis) lenis.stop();
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      if (lenis) lenis.start();
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      if (lenis) lenis.start();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const navLinks = [
    { number: '01', nameEs: 'Portfolio', nameEn: 'Portfolio', href: '#portfolio' },
    { number: '02', nameEs: 'Sobre Mí', nameEn: 'About', href: '#about' },
    { number: '03', nameEs: 'Proceso', nameEn: 'Process', href: '#process' },
    { number: '04', nameEs: 'Contacto', nameEn: 'Contact', href: '#contact' },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const wasDrawerOpen = isMobileMenuOpen;
    if (wasDrawerOpen) {
      setIsMobileMenuOpen(false);
    }

    const performScroll = () => {
      const targetId = href.replace('#', '');
      const lenis = (window as any).lenis;
      if (!targetId) {
        if (lenis) lenis.scrollTo(0, { duration: 1.1 });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const element = document.getElementById(targetId);
      if (element) {
        if (lenis) {
          lenis.scrollTo(element, { offset: -60, duration: 1.1 });
        } else {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    };

    if (wasDrawerOpen) {
      // Allow drawer exit animation & scroll unlock to settle before scrolling
      window.setTimeout(performScroll, 180);
    } else {
      performScroll();
    }
  };

  const smoothEase = [0.22, 1, 0.36, 1] as const;

  return (
    <>
      <motion.nav
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.65, ease: smoothEase }}
        className={`site-navbar fixed top-0 left-0 right-0 z-[80] transition-[background-color,border-color,box-shadow,padding] duration-300 ease-out ${
          isScrolled 
            ? 'bg-[#5E3F47]/92 backdrop-blur-xl pt-[max(env(safe-area-inset-top),0.75rem)] pb-3 sm:pb-3.5 border-b border-white/20 shadow-[0_4px_30px_rgba(28,14,20,0.5)]' 
            : 'bg-transparent pt-[max(env(safe-area-inset-top),1.1rem)] pb-3.5 sm:pb-5 border-b border-transparent'
        }`}
      >
        <div className="max-w-[1440px] mx-auto pl-[max(env(safe-area-inset-left),1rem)] pr-[max(env(safe-area-inset-right),1rem)] sm:px-6 lg:px-12 flex justify-between items-center gap-3">
          <a 
            href="#" 
            onClick={(e) => handleNavClick(e, '#')}
            className="text-[clamp(0.875rem,3vw,1.35rem)] whitespace-nowrap min-h-[44px] inline-flex items-center font-serif font-bold tracking-[0.04em] uppercase border-b-2 border-[#B8C5A8] pb-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] text-[#faf7f2] hover:text-[#ffd8dc] transition-colors shrink-0"
            aria-label={t("Marina Martín Prieto · Inicio", "Marina Martín Prieto · Home")}
          >
            MARINA • MARTÍN PRIETO
          </a>

          {/* Desktop Nav (lg+ to prevent tablet crowding) */}
          <div className="hidden lg:flex items-center gap-6 xl:gap-8 text-xs uppercase tracking-[0.18em] font-sans text-[#faf7f2] font-semibold">
            {navLinks.map((link) => (
              <a
                key={link.nameEn}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="hover:text-[#ffd8dc] transition-colors min-h-[44px] flex items-center px-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8]"
              >
                {t(link.nameEs, link.nameEn)}
              </a>
            ))}
            <button 
              type="button"
              onClick={toggleLang}
              className="flex items-center gap-1.5 transition-colors ml-1 border border-white/30 hover:border-[#ffd8dc] px-3.5 min-h-[44px] min-w-[44px] rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] cursor-pointer font-sans font-bold text-[#faf7f2] backdrop-blur-md bg-white/12 hover:bg-white/22 shrink-0 whitespace-nowrap"
              aria-label={lang === 'es' ? 'Cambiar idioma a Inglés (EN)' : 'Switch language to Spanish (ES)'}
              title={lang === 'es' ? 'Cambiar a Inglés' : 'Switch to Spanish'}
            >
              <Globe size={14} className="text-[#B8C5A8] shrink-0" aria-hidden="true" />
              <span className={`text-xs font-sans tracking-[0.08em] ${lang === 'es' ? 'text-[#B8C5A8] font-extrabold underline underline-offset-2' : 'text-[#faf7f2]/80 hover:text-[#ffd8dc] font-semibold'}`}>ES</span>
              <span className="text-white/40 text-xs">/</span>
              <span className={`text-xs font-sans tracking-[0.08em] ${lang === 'en' ? 'text-[#B8C5A8] font-extrabold underline underline-offset-2' : 'text-[#faf7f2]/80 hover:text-[#ffd8dc] font-semibold'}`}>EN</span>
            </button>
          </div>

          {/* Mobile & Tablet Hamburger Toggle Button (Min 44x44px) */}
          <button
            type="button"
            className="lg:hidden flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] relative group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] rounded-xl shrink-0 touch-manipulation"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? t("Cerrar menú de navegación", "Close navigation menu") : t("Abrir menú de navegación", "Open navigation menu")}
          >
            {/* Diamond shape backdrop */}
            <div className="absolute inset-1 bg-white/15 backdrop-blur-md border border-white/25 rotate-45 organic-diamond transition-[background-color,border-color] duration-300 ease-out group-hover:border-[#B8C5A8] group-hover:bg-[#B8C5A8]/20 shadow-sm" />
            
            {/* Animated 3-line hamburger to X morph (transform/opacity only) */}
            <div className="relative z-10 w-5 h-4 flex flex-col justify-between items-center pointer-events-none">
              <span 
                className={`w-5 h-[2px] rounded-full transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center ${
                  isMobileMenuOpen ? 'rotate-45 translate-y-[7px] bg-[#B8C5A8]' : 'bg-[#faf7f2]'
                }`}
              />
              <span 
                className={`w-5 h-[2px] bg-[#B8C5A8] rounded-full transition-[transform,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center ${
                  isMobileMenuOpen ? 'opacity-0 scale-x-0' : 'scale-x-[0.7] group-hover:scale-x-100 opacity-100'
                }`}
              />
              <span 
                className={`w-5 h-[2px] rounded-full transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center ${
                  isMobileMenuOpen ? '-rotate-45 -translate-y-[7px] bg-[#B8C5A8]' : 'bg-[#faf7f2]'
                }`}
              />
            </div>
          </button>
        </div>
      </motion.nav>

      {/* Fullscreen Mobile & Tablet Drawer Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            key="mobile-drawer-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: smoothEase }}
            className="fixed inset-0 z-[85] lg:hidden"
          >
            {/* Dimmed Backdrop Overlay */}
            <div
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-[#180a0e]/70 backdrop-blur-sm"
              aria-hidden="true"
            />

            {/* Menu Drawer Panel — Smooth GPU slide from top edge */}
            <motion.div
              initial={{ y: '-100%' }}
              animate={{ y: '0%' }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.38, ease: smoothEase }}
              className="mobile-drawer-panel relative w-full max-h-[100dvh] overflow-y-auto overscroll-contain bg-[#5E3F47] border-b border-white/20 shadow-[0_20px_50px_rgba(28,14,20,0.5)] pl-[max(env(safe-area-inset-left),1.25rem)] pr-[max(env(safe-area-inset-right),1.25rem)] sm:px-8 pt-[max(env(safe-area-inset-top),0.75rem)] pb-[max(env(safe-area-inset-bottom),1.5rem)] flex flex-col justify-between text-[#faf7f2] will-change-transform"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between gap-3 pt-2 pb-4 border-b border-white/15">
                <div className="flex flex-col min-w-0">
                  <span className="text-sm sm:text-base font-serif font-bold text-[#faf7f2] uppercase tracking-[0.05em] truncate">
                    MARINA MARTÍN PRIETO
                  </span>
                  <span className="text-[11px] font-sans font-semibold tracking-[0.16em] text-[#B8C5A8] uppercase flex items-center gap-1 mt-0.5">
                    <Sparkles size={11} className="text-[#B8C5A8] shrink-0" />
                    <span className="truncate">{t("Concept Art & Bellas Artes", "Concept Art & Fine Arts")}</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-[#faf7f2] hover:text-[#B8C5A8] hover:border-[#B8C5A8] transition-colors duration-200 cursor-pointer shrink-0 touch-manipulation"
                  aria-label={t("Cerrar menú", "Close menu")}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Navigation Links with Smooth Stagger (no conflicting transition-all on motion elements) */}
              <nav className="drawer-nav py-5 flex flex-col gap-1.5" aria-label={t("Navegación móvil", "Mobile navigation")}>
                {navLinks.map((link, index) => (
                  <motion.a
                    key={link.nameEn}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      delay: 0.08 + index * 0.04,
                      duration: 0.3,
                      ease: smoothEase,
                    }}
                    className="flex items-center justify-between px-3.5 py-3 rounded-2xl hover:bg-white/10 border border-transparent hover:border-white/20 transition-colors duration-200 group min-h-[48px] touch-manipulation"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-mono text-[#B8C5A8] font-bold shrink-0">
                        {link.number}
                      </span>
                      <span className="text-lg sm:text-xl font-serif font-bold text-[#faf7f2] group-hover:text-[#ffd8dc] transition-colors italic truncate">
                        {t(link.nameEs, link.nameEn)}
                      </span>
                    </div>
                    <ArrowRight size={18} className="text-[#eedbe1] group-hover:text-[#ffd8dc] group-hover:translate-x-1 transition-[transform,color] duration-200 shrink-0" />
                  </motion.a>
                ))}
              </nav>

              {/* Bottom Actions & Language Selector */}
              <div className="pt-4 border-t border-white/15 space-y-3.5">
                {/* Language Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-2xl bg-white/[0.06] border border-white/15">
                  <span className="text-xs font-sans uppercase tracking-[0.14em] text-[#eedbe1] pl-2 flex items-center gap-1.5 font-semibold">
                    <Globe size={14} className="text-[#B8C5A8]" />
                    {t("Idioma", "Language")}:
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (lang !== 'es') toggleLang();
                      }}
                      className={`text-xs font-sans tracking-[0.08em] px-3.5 min-h-[44px] rounded-xl font-bold transition-colors duration-200 touch-manipulation ${
                        lang === 'es'
                          ? 'bg-[#5b6c4b] text-[#faf7f2] border border-[#7e946a] shadow-md'
                          : 'text-[#faf7f2] hover:text-[#B8C5A8] bg-white/10 border border-transparent'
                      }`}
                    >
                      ESPAÑOL
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (lang !== 'en') toggleLang();
                      }}
                      className={`text-xs font-sans tracking-[0.08em] px-3.5 min-h-[44px] rounded-xl font-bold transition-colors duration-200 touch-manipulation ${
                        lang === 'en'
                          ? 'bg-[#5b6c4b] text-[#faf7f2] border border-[#7e946a] shadow-md'
                          : 'text-[#faf7f2] hover:text-[#B8C5A8] bg-white/10 border border-transparent'
                      }`}
                    >
                      ENGLISH
                    </button>
                  </div>
                </div>

                {/* Direct Action Buttons */}
                <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      downloadCV();
                    }}
                    className="flex items-center justify-center gap-2 px-4 min-h-[46px] rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-xs font-sans uppercase tracking-[0.08em] text-[#faf7f2] font-bold transition-[background-color,border-color,transform] duration-200 active:scale-[0.98] shadow-sm touch-manipulation whitespace-nowrap"
                  >
                    <Download size={14} className="text-[#B8C5A8] shrink-0" aria-hidden="true" />
                    <span>{t("Currículum", "Resume")}</span>
                  </button>

                  <a
                    href="#contact"
                    onClick={(e) => handleNavClick(e, '#contact')}
                    className="flex items-center justify-center gap-2 px-4 min-h-[46px] rounded-xl bg-[#faf7f2] hover:bg-[#B8C5A8] text-xs font-sans uppercase tracking-[0.08em] text-[#1a2216] hover:text-[#1a2216] font-extrabold transition-[background-color,transform] duration-200 active:scale-[0.98] shadow-md touch-manipulation whitespace-nowrap"
                  >
                    <span className="text-[#1a2216]">{t("Contacto", "Contact")}</span>
                    <ArrowRight size={14} className="text-[#1a2216] shrink-0" aria-hidden="true" />
                  </a>
                </div>

                {/* Subtle Status Line */}
                <p className="text-xs font-sans text-center text-[#eedbe1] pt-1 font-medium">
                  ✦ {t("Disponible para comisiones & estudios de arte", "Available for commissions & art studios")}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
