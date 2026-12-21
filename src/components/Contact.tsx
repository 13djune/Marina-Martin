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
import {
  ArtStationIcon,
  LinkedInIcon,
  InstagramIcon,
  TikTokIcon,
  type SocialIconProps,
} from './ui/SocialIcons';
import type React from 'react';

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
  icon: React.FC<SocialIconProps>;
}

const SOCIAL_LINKS: SocialLink[] = [
  {
    name: 'ArtStation',
    handle: 'aniraa',
    url: 'https://www.artstation.com/aniraa',
    labelEs: 'ArtStation de Marina Martín Prieto (abre en una pestaña nueva)',
    labelEn: "Marina Martín Prieto's ArtStation (opens in a new tab)",
    icon: ArtStationIcon,
  },
  {
    name: 'LinkedIn',
    handle: 'Marina Martín Prieto',
    url: 'https://www.linkedin.com/in/marina-martin-prieto/',
    labelEs: 'LinkedIn de Marina Martín Prieto (abre en una pestaña nueva)',
    labelEn: "Marina Martín Prieto's LinkedIn (opens in a new tab)",
    icon: LinkedInIcon,
  },
  {
    name: 'Instagram',
    handle: '@black_umi',
    url: 'https://www.instagram.com/black_umi',
    labelEs: 'Instagram de Marina Martín Prieto (abre en una pestaña nueva)',
    labelEn: "Marina Martín Prieto's Instagram (opens in a new tab)",
    icon: InstagramIcon,
  },
  {
    name: 'TikTok',
    handle: '@black_umi',
    url: 'https://www.tiktok.com/@black_umi',
    labelEs: 'TikTok de Marina Martín Prieto (abre en una pestaña nueva)',
    labelEn: "Marina Martín Prieto's TikTok (opens in a new tab)",
    icon: TikTokIcon,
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
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      });

      tl.fromTo(
        headerRef.current,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', clearProps: 'transform' }
      );

      if (cardsRef.current) {
        const blocks = cardsRef.current.querySelectorAll('.contact-reveal');
        tl.fromTo(
          blocks,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.55, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' },
          '-=0.35'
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
      className="section-fluid overflow-x-clip relative z-10"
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
          className="text-center mb-10 sm:mb-14 will-change-transform"
        >
          <p className="text-xs font-sans uppercase tracking-[0.2em] text-[#B8C5A8] font-bold mb-3">
            {t('Contacto Directo & Encargos', 'Direct Inquiries & Commissions')}
          </p>
          <h2
            id="contact-heading"
            className="text-fluid-h2 font-serif text-[#faf7f2] italic mb-5 font-bold text-balance"
          >
            {t('Hablemos de tu', "Let's talk about your")}
            <br />
            <span className="text-[#B8C5A8]">
              {t('Proyecto', 'Project')}
            </span>
          </h2>
          <p className="text-fluid-lead text-[#eedbe1] mt-4 max-w-2xl mx-auto font-body font-normal">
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
          <div className="contact-reveal relative rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-7 bg-[#472d34]/95 border border-[#B8C5A8]/30 shadow-[0_18px_40px_rgba(24,11,16,0.35)]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-6">
              {/* Email identity */}
              <div className="flex flex-col min-[380px]:flex-row items-start min-[380px]:items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#5b6c4b]/35 border border-[#B8C5A8]/45 flex items-center justify-center text-[#B8C5A8] shrink-0">
                  <Mail size={21} aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-sans uppercase tracking-[0.18em] text-[#B8C5A8] font-bold mb-0.5">
                    {t('Correo electrónico directo', 'Direct email address')}
                  </p>
                  <p className="text-[clamp(1rem,2.2vw,1.35rem)] font-sans font-bold text-[#faf7f2] tracking-tight [overflow-wrap:anywhere]">
                    {ARTIST_EMAIL}
                  </p>
                  <p className="text-xs font-sans font-medium text-[#eedbe1]/90 mt-1">
                    {t(
                      'Respuesta habitual en 24–48 h laborables',
                      'Typical reply within 24–48 business hours'
                    )}
                  </p>
                </div>
              </div>

              {/* Primary mailto link & Secondary copy button */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0 lg:w-auto">
                <a
                  href={mailtoHref}
                  className="group flex-1 lg:flex-none min-h-[48px] px-5 py-3 rounded-2xl bg-[#faf7f2] hover:bg-[#B8C5A8] text-[#1a2216] hover:text-[#1a2216] text-xs sm:text-sm font-sans font-extrabold uppercase tracking-[0.06em] transition-colors duration-200 inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#faf7f2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#472d34]"
                >
                  <Mail
                    size={16}
                    className="text-[#1a2216] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-[#1a2216]">
                    {t('Enviar correo', 'Send email')}
                  </span>
                  <ArrowUpRight
                    size={16}
                    className="text-[#1a2216] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
                  className={`flex-1 lg:flex-none min-h-[48px] px-5 py-3 rounded-2xl border text-xs sm:text-sm font-sans font-bold uppercase tracking-[0.06em] transition-colors duration-200 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#472d34] ${
                    copiedEmail
                      ? 'bg-[#5b6c4b] border-[#B8C5A8] text-[#faf7f2] hover:bg-[#5b6c4b] hover:text-[#faf7f2]'
                      : 'bg-white/12 hover:bg-white/20 border-white/30 hover:border-[#B8C5A8] text-[#faf7f2] hover:text-white'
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

          {/* Two-Column Balanced 50/50 Secondary Grid: What to Include + Professional Socials */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Checklist: What to include in the email */}
            <div className="contact-reveal relative rounded-3xl p-6 sm:p-8 bg-[#472d34]/90 border border-white/15 shadow-[0_14px_34px_rgba(24,11,16,0.3)] flex flex-col">
              <div className="mb-6">
                <p className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#B8C5A8] font-bold mb-1.5">
                  {t('Para agilizar el primer contacto', 'To streamline first contact')}
                </p>
                <h3 className="text-xl sm:text-2xl font-serif italic font-bold text-[#faf7f2] mb-2">
                  {t('Qué incluir en tu correo', 'What to include in your email')}
                </h3>
                <p className="text-xs sm:text-sm font-body font-normal text-[#eedbe1]/90 leading-relaxed">
                  {t(
                    'Con estos tres puntos puedo valorar el alcance de tu proyecto y responderte con una propuesta clara.',
                    'With these three details I can estimate scope quickly and reply with a clear proposal.'
                  )}
                </p>
              </div>

              <ul className="flex-1 flex flex-col justify-between gap-3.5">
                {checklistItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li
                      key={item.titleEs}
                      className="flex-1 flex items-center gap-3.5 p-4 rounded-2xl bg-[#341f25]/80 border border-white/10"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#5b6c4b]/35 border border-[#B8C5A8]/35 flex items-center justify-center text-[#B8C5A8] shrink-0">
                        <Icon size={17} aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-base font-serif italic font-bold text-[#faf7f2] leading-snug">
                          {t(item.titleEs, item.titleEn)}
                        </p>
                        <p className="text-xs sm:text-sm font-body font-normal text-[#eedbe1]/90 leading-relaxed mt-0.5">
                          {t(item.descEs, item.descEn)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Professional Social Links */}
            <div className="contact-reveal relative rounded-3xl p-6 sm:p-8 bg-[#3a4732]/92 border border-[#B8C5A8]/30 shadow-[0_14px_34px_rgba(20,26,16,0.32)] flex flex-col">
              <div className="mb-6">
                <div className="flex items-center gap-2 text-[11px] font-sans uppercase tracking-[0.2em] text-[#B8C5A8] font-bold mb-1.5">
                  <Globe size={13} aria-hidden="true" />
                  <span>{t('Redes & Portfolios', 'Socials & Portfolios')}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-serif italic font-bold text-[#faf7f2] mb-2">
                  {t('Redes profesionales', 'Professional networks')}
                </h3>
                <p className="text-xs sm:text-sm font-body font-normal text-[#e4ebd9]/90 leading-relaxed">
                  {t(
                    'También puedes seguir mis procesos, estudios recientes y novedades profesionales en otras plataformas.',
                    'You can also follow my process, recent visual studies, and studio updates on other platforms.'
                  )}
                </p>
              </div>

              <nav
                aria-label={t(
                  'Enlaces a redes sociales profesionales',
                  'Professional social media links'
                )}
                className="flex-1 flex flex-col"
              >
                <ul className="flex-1 flex flex-col justify-between gap-3">
                  {SOCIAL_LINKS.map((social) => {
                    const SocialIcon = social.icon;
                    return (
                      <li key={social.name} className="flex-1 flex">
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t(social.labelEs, social.labelEn)}
                          className="group w-full min-h-[58px] px-4 py-3 rounded-2xl bg-[#293323]/85 hover:bg-[#faf7f2] border border-[#B8C5A8]/25 hover:border-[#faf7f2] text-[#faf7f2] hover:text-[#263120] transition-colors duration-200 flex items-center justify-between gap-3 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#faf7f2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#3a4732]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-10 h-10 rounded-xl bg-[#3a4732]/90 group-hover:bg-[#263120]/10 border border-[#B8C5A8]/30 group-hover:border-[#263120]/20 flex items-center justify-center text-[#B8C5A8] group-hover:text-[#263120] transition-colors duration-200 shrink-0">
                              <SocialIcon className="w-5 h-5" />
                            </span>
                            <div className="min-w-0">
                              <span className="block text-base font-serif italic font-bold leading-snug text-current">
                                {social.name}
                              </span>
                              <span className="block text-xs font-sans font-medium text-[#d8e2cd]/85 group-hover:text-[#263120]/80 transition-colors duration-200 truncate">
                                {social.handle}
                              </span>
                            </div>
                          </div>
                          <ArrowUpRight
                            size={18}
                            className="text-[#B8C5A8] group-hover:text-[#263120] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200 shrink-0"
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
