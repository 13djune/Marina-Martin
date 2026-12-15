import { useLanguage } from '../LanguageContext';
import { InstagramIcon, LinkedInIcon } from './ui/SocialIcons';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#3f252c] pl-[max(env(safe-area-inset-left),1.25rem)] pr-[max(env(safe-area-inset-right),1.25rem)] sm:px-6 lg:px-12 border-t border-white/15 text-center relative overflow-x-clip transition-all duration-700 pt-10 sm:pt-12 pb-[max(env(safe-area-inset-bottom),2.5rem)] text-[#faf7f2]">
      {/* Background glow (Hardware-friendly radial gradient, no expensive blur filter) */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[min(600px,100vw)] h-28 pointer-events-none" 
        style={{
          background: 'radial-gradient(ellipse at 50% 0%, rgba(184, 197, 168, 0.16) 0%, transparent 70%)'
        }}
        aria-hidden="true" 
      />

      <div className="max-w-[1440px] mx-auto relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-center text-[11px] sm:text-xs font-sans uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#eedbe1] gap-3 sm:gap-4 md:gap-6 font-medium">
          <div>© {new Date().getFullYear()} Marina Martín Prieto</div>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <a 
              href="https://www.instagram.com/black_umi" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-[#B8C5A8] hover:text-[#ffd8dc] font-semibold transition-colors min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-2 px-2 underline decoration-[#B8C5A8]/50 hover:decoration-[#ffd8dc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] touch-manipulation"
              aria-label={t("Instagram de Marina Martín Prieto (abre en pestaña nueva)", "Marina Martín Prieto's Instagram (opens in new tab)")}
            >
              <InstagramIcon className="w-4 h-4 shrink-0" />
              <span>Instagram ↗</span>
            </a>
            <a 
              href="https://www.linkedin.com/in/marina-martin-prieto/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-[#B8C5A8] hover:text-[#ffd8dc] font-semibold transition-colors min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-2 px-2 underline decoration-[#B8C5A8]/50 hover:decoration-[#ffd8dc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] touch-manipulation"
              aria-label={t("LinkedIn de Marina Martín Prieto (abre en pestaña nueva)", "Marina Martín Prieto's LinkedIn (opens in new tab)")}
            >
              <LinkedInIcon className="w-4 h-4 shrink-0" />
              <span>LinkedIn ↗</span>
            </a>
          </div>
          <div className="text-[#B8C5A8] font-bold">{t("Artista Conceptual", "Concept Artist")}</div>
        </div>
      </div>
    </footer>
  );
}
