import { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Mail,
  Copy,
  Check,
  ArrowUpRight,
  Sparkles,
  Image as ImageIcon,
  CalendarClock,
  Globe,
} from 'lucide-react';
import { useLanguage } from '../LanguageContext';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// =============================================================================
// CONFIGURACIÓN DE CONTACTO DIRECTO Y REDES PROFESIONALES
// Sustituye el correo y las URLs de tus perfiles cuando quieras actualizarlos.
// =============================================================================
const ARTIST_EMAIL = 'marina.martin.prieto@gmail.com';

interface SocialLink {
  name: string;
  handle: string;
  url: string;
  labelEs: string;
  labelEn: string;
}

const SOCIAL_LINKS: SocialLink[] = [
  {
    name: 'ArtStation',
    handle: 'Portfolio & Concept Art',
    url: 'https://www.artstation.com/',
    labelEs: 'ArtStation profesional (abre en una pestaña nueva)',
    labelEn: 'Professional ArtStation profile (opens in a new tab)',
  },
  {
    name: 'LinkedIn',
    handle: 'Marina Martín Prieto',
    url: 'https://www.linkedin.com/in/marina-martin-prieto/',
    labelEs: 'LinkedIn de Marina Martín Prieto (abre en una pestaña nueva)',
    labelEn: "Marina Martín Prieto's LinkedIn (opens in a new tab)",
  },
  {
    name: 'Instagram',
    handle: '@black_umi',
    url: 'https://www.instagram.com/black_umi',
    labelEs: 'Instagram de Marina Martín Prieto (abre en una pestaña nueva)',
    labelEn: "Marina Martín Prieto's Instagram (opens in a new tab)",
  },
  {
    name: 'Behance',
    handle: 'Visual Development',
    url: 'https://www.behance.net/',
    labelEs: 'Behance profesional (abre en una pestaña nueva)',
    labelEn: 'Professional Behance profile (opens in a new tab)',
  },
];

export default function Contact() {
  const { lang, t } = useLanguage();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const copyTimerRef = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          toggleActions: 'play none none none',
        },
      });

      tl.fromTo(
        headerRef.current,
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform' }
      );

      if (cardsRef.current) {
        const blocks = cardsRef.current.querySelectorAll('.contact-reveal');
        tl.fromTo(
          blocks,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.65, stagger: 0.1, ease: 'power2.out', clearProps: 'transform' },
          '-=0.4'
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const mailtoHref =
    lang === 'es'
      ? `mailto:${ARTIST_EMAIL}?subject=Consulta%20de%20encargo`
      : `mailto:${ARTIST_EMAIL}?subject=Commission%20inquiry`;

  const handleCopyEmail = async () => {
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(ARTIST_EMAIL);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = ARTIST_EMAIL;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    setCopiedEmail(true);
    setLiveAnnouncement(
      lang === 'es'
        ? `Correo copiado al portapapeles: ${ARTIST_EMAIL}`
        : `Email copied to clipboard: ${ARTIST_EMAIL}`
    );

    copyTimerRef.current = window.setTimeout(() => {
      setCopiedEmail(false);
      setLiveAnnouncement('');
      copyTimerRef.current = null;
    }, 3000);
  };

  const checklistItems = [
    {
      icon: Sparkles,
      titleEs: 'Idea del proyecto',
      titleEn: 'Project idea',
      descEs:
        'Tipo de encargo (diseño de personajes, entornos, ilustraciones o desarrollo visual) y breve contexto.',
      descEn:
        'Type of commission (character design, environments, illustrations, or visual development) and brief context.',
    },
    {
      icon: ImageIcon,
      titleEs: 'Referencias visuales',
      titleEn: 'Visual references',
      descEs:
        'Imágenes, moodboards, paletas o enlaces que ayuden a definir el tono y la estética buscada.',
      descEn:
        'Images, moodboards, color palettes, or links that help define the desired mood and aesthetic.',
    },
    {
      icon: CalendarClock,
      titleEs: 'Plazo aproximado',
      titleEn: 'Approximate timeline',
      descEs:
        'Fecha orientativa de entrega o disponibilidad estimada para organizar el calendario de trabajo.',
      descEn:
        'Estimated deadline or target schedule so we can align availability and milestones.',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="py-24 relative z-10 px-6 overflow-hidden"
    >
      {/* Screen-reader live region for copy confirmation */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {liveAnnouncement}
      </div>

      <div className="max-w-5xl mx-auto">
        {/* Section Heading */}
        <header
          ref={headerRef}
          className="text-center mb-14 will-change-transform"
        >
          <p className="text-xs font-mono uppercase tracking-[0.25em] text-[#B8C5A8] font-bold mb-3">
            {t('CONTACTO DIRECTO & ENCARGOS', 'DIRECT INQUIRIES & COMMISSIONS')}
          </p>
          <h2
            id="contact-heading"
            className="text-4xl md:text-5xl font-serif text-[#faf7f2] italic mb-5 font-bold"
          >
            {t('Hablemos de tu', "Let's talk about your")}
            <br />
            <span className="text-[#B8C5A8] font-black not-italic uppercase tracking-widest">
              {t('Proyecto', 'Project')}
            </span>
          </h2>
          <p className="text-[#eedbe1] mt-4 max-w-2xl mx-auto text-base sm:text-lg font-serif leading-relaxed">
            {t(
              <>
                ¿Buscas <strong className="text-white font-semibold">concept art, diseño de personajes o entornos</strong>? Escríbeme directamente por correo y coordinamos la <strong className="text-white font-semibold">visión artística</strong> de tu obra.
              </>,
              <>
                Looking for <strong className="text-white font-semibold">concept art, character design, or environments</strong>? Reach out directly by email and let&apos;s shape the <strong className="text-white font-semibold">artistic vision</strong> together.
              </>
            )}
          </p>
        </header>

        <div ref={cardsRef} className="space-y-6">
          {/* Primary Direct Email Card */}
          <div className="contact-reveal relative rounded-3xl p-6 sm:p-9 md:p-10 bg-[#472d34]/95 border border-[#B8C5A8]/30 shadow-[0_18px_40px_rgba(24,11,16,0.35)]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-7">
              {/* Email identity */}
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                <div className="w-13 h-13 rounded-2xl bg-[#5b6c4b]/35 border border-[#B8C5A8]/45 flex items-center justify-center text-[#B8C5A8] shrink-0">
                  <Mail size={24} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#B8C5A8] font-bold mb-1">
                    {t('Correo electrónico directo', 'Direct email address')}
                  </p>
                  <p className="text-lg sm:text-xl md:text-2xl font-mono font-bold text-[#faf7f2] tracking-tight break-all sm:break-normal">
                    {ARTIST_EMAIL}
                  </p>
                  <p className="text-xs font-mono text-[#eedbe1]/90 mt-1.5">
                    {t(
                      'Respuesta habitual en 24–48 h laborables',
                      'Typical reply within 24–48 business hours'
                    )}
                  </p>
                </div>
              </div>

              {/* Primary mailto link & Secondary copy button */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <a
                  href={mailtoHref}
                  className="group min-h-[48px] px-6 py-3 rounded-2xl bg-[#faf7f2] hover:bg-[#B8C5A8] text-[#263120] hover:text-[#263120] text-xs sm:text-sm font-mono font-black uppercase tracking-wider transition-colors duration-200 inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#faf7f2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#472d34]"
                >
                  <Mail
                    size={16}
                    className="text-[#263120] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-[#263120]">
                    {t('Enviar correo', 'Send email')}
                  </span>
                  <ArrowUpRight
                    size={16}
                    className="text-[#263120] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={
                    copiedEmail
                      ? t('Correo copiado al portapapeles', 'Email copied to clipboard')
                      : t(
                          `Copiar correo ${ARTIST_EMAIL} al portapapeles`,
                          `Copy email ${ARTIST_EMAIL} to clipboard`
                        )
                  }
                  className={`min-h-[48px] min-w-[168px] px-5 py-3 rounded-2xl border text-xs sm:text-sm font-mono font-bold uppercase tracking-wider transition-colors duration-200 inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#472d34] ${
                    copiedEmail
                      ? 'bg-[#5b6c4b] border-[#B8C5A8] text-[#faf7f2] hover:bg-[#5b6c4b] hover:text-[#faf7f2]'
                      : 'bg-white/[0.08] hover:bg-white/[0.16] border-white/25 hover:border-[#B8C5A8]/70 text-[#faf7f2] hover:text-[#faf7f2]'
                  }`}
                >
                  {copiedEmail ? (
                    <>
                      <Check
                        size={16}
                        className="text-[#faf7f2] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t('¡Copiado!', 'Copied!')}</span>
                    </>
                  ) : (
                    <>
                      <Copy
                        size={16}
                        className="text-[#B8C5A8] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t('Copiar correo', 'Copy email')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Two-Column Secondary Grid: What to Include + Professional Socials */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Checklist: What to include in the email */}
            <div className="contact-reveal lg:col-span-7 relative rounded-3xl p-6 sm:p-8 bg-[#472d34]/90 border border-white/15 shadow-[0_14px_34px_rgba(24,11,16,0.3)]">
              <div className="mb-6">
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#B8C5A8] font-bold mb-1.5">
                  {t('PARA AGILIZAR EL PRIMER CONTACTO', 'TO STREAMLINE FIRST CONTACT')}
                </p>
                <h3 className="text-xl sm:text-2xl font-serif italic font-bold text-[#faf7f2]">
                  {t('Qué incluir en tu correo', 'What to include in your email')}
                </h3>
              </div>

              <ul className="space-y-4">
                {checklistItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li
                      key={item.titleEs}
                      className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#341f25]/80 border border-white/10"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#5b6c4b]/35 border border-[#B8C5A8]/35 flex items-center justify-center text-[#B8C5A8] shrink-0 mt-0.5">
                        <Icon size={17} aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-mono font-bold text-[#faf7f2] tracking-wide">
                          {t(item.titleEs, item.titleEn)}
                        </p>
                        <p className="text-xs sm:text-sm font-serif text-[#eedbe1]/90 leading-relaxed mt-0.5">
                          {t(item.descEs, item.descEn)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Professional Social Links */}
            <div className="contact-reveal lg:col-span-5 relative rounded-3xl p-6 sm:p-8 bg-[#3a4732]/92 border border-[#B8C5A8]/30 shadow-[0_14px_34px_rgba(20,26,16,0.32)] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#B8C5A8] font-bold mb-1.5">
                  <Globe size={13} aria-hidden="true" />
                  <span>{t('REDES & PORTFOLIOS', 'SOCIALS & PORTFOLIOS')}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-serif italic font-bold text-[#faf7f2] mb-2">
                  {t('Redes profesionales', 'Professional networks')}
                </h3>
                <p className="text-xs sm:text-sm font-serif text-[#e4ebd9]/90 leading-relaxed mb-6">
                  {t(
                    'También puedes seguir mis procesos, estudios recientes y novedades profesionales en otras plataformas.',
                    'You can also follow my process, recent visual studies, and studio updates on other platforms.'
                  )}
                </p>

                <nav
                  aria-label={t(
                    'Enlaces a redes sociales profesionales',
                    'Professional social media links'
                  )}
                >
                  <ul className="space-y-2.5">
                    {SOCIAL_LINKS.map((social) => (
                      <li key={social.name}>
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t(social.labelEs, social.labelEn)}
                          className="group min-h-[48px] px-4 py-3 rounded-2xl bg-[#293323]/85 hover:bg-[#faf7f2] border border-[#B8C5A8]/25 hover:border-[#faf7f2] text-[#faf7f2] hover:text-[#263120] transition-colors duration-200 flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#faf7f2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#3a4732]"
                        >
                          <div className="min-w-0">
                            <span className="block text-sm font-mono font-bold tracking-wide text-current">
                              {social.name}
                            </span>
                            <span className="block text-xs font-serif italic text-[#d8e2cd]/85 group-hover:text-[#263120]/80 transition-colors duration-200 truncate">
                              {social.handle}
                            </span>
                          </div>
                          <ArrowUpRight
                            size={18}
                            className="text-[#B8C5A8] group-hover:text-[#263120] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200 shrink-0"
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
