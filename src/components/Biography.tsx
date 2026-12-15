import { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../LanguageContext';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { Download, FileText, ArrowDown, Briefcase, GraduationCap, Trophy, Award, Languages, ZoomIn, X } from 'lucide-react';
import ProfileCard from './ProfileCard';
import { downloadCV, downloadPortfolio } from '../utils/downloadHelpers';

export default function Biography() {
  const { t } = useLanguage();
  const chartWrapperRef = useRef<HTMLDivElement>(null);
  const [expandedAwardImage, setExpandedAwardImage] = useState<{
    url: string;
    titleEs: string;
    titleEn: string;
    subtitleEs: string;
    subtitleEn: string;
  } | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpandedAwardImage(null);
      }
    };
    if (expandedAwardImage) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [expandedAwardImage]);

  const skillsData = [
    { subject: t('Pintura clásica', 'Classic Painting'), A: 94, fullMark: 100 },
    { subject: 'Affinity', A: 65, fullMark: 100 },
    { subject: 'Photoshop', A: 95, fullMark: 100 },
    { subject: t('Herramientas IA', 'AI Tools'), A: 80, fullMark: 100 },
    { subject: 'Procreate', A: 95, fullMark: 100 },
    { subject: 'Blender', A: 75, fullMark: 100 },
  ];

  const specialties = [
    {
      titleEs: 'Concept Art',
      titleEn: 'Concept Art',
      subEs: 'Entornos, atmósferas y props narrativos',
      subEn: 'Environments, atmospheres & narrative props',
    },
    {
      titleEs: 'Ilustración',
      titleEn: 'Illustration',
      subEs: 'Estudio de la luz, claroscuro y teoría del color',
      subEn: 'Light studies, chiaroscuro & color theory',
    },
    {
      titleEs: 'Desarrollo Visual',
      titleEn: 'Visual Development',
      subEs: 'Diseño de mundos y narrativa visual para producción',
      subEn: 'World-building & visual storytelling for production',
    },
  ];

  return (
    <section 
      id="about" 
      className="section-fluid overflow-x-clip relative z-10 text-[#faf7f2]"
    >
      {/* Subtle Luminous Sage Ambient Light */}
      <div 
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 20%, rgba(184, 197, 168, 0.09) 0%, transparent 70%)'
        }}
        aria-hidden="true"
      />

      <div className="container-fluid relative z-10">
        {/* ================================================================= */}
        {/* TIER 0: SOBRE LA ARTISTA — Balanced 2-Column Portrait + Bio Split */}
        {/* ================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-14 items-center mb-12 sm:mb-16">
          {/* Left Column: Artist Portrait Card */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <ProfileCard
              name=""
              title=""
              handle="black_umi"
              status={t("Disponible para trabajo", "Available for work")}
              contactText={t("Contacto", "Contact")}
              avatarUrl="/assets/aistudio/foto_cv_f98d806c.png"
              miniAvatarUrl="/assets/aistudio/ilustracion_carmilla_01_ab181747.webp"
              showUserInfo={true}
              enableTilt={true}
              enableMobileTilt={false}
              behindGlowEnabled={true}
              behindGlowColor="rgba(184, 197, 168, 0.45)"
              innerGradient="linear-gradient(145deg, rgba(91, 108, 75, 0.3) 0%, rgba(35, 48, 32, 0.85) 100%)"
              onContactClick={() => {
                const element = document.getElementById('contact');
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            />
          </div>

          {/* Right Column: Seamless Editorial Bio Integrated Directly Beside Portrait */}
          <div className="lg:col-span-7 flex flex-col justify-center py-2 lg:pl-2">
            <div>
              <p className="text-xs font-sans uppercase tracking-[0.2em] text-[#B8C5A8] mb-3 font-bold">
                {t("Sobre la Artista", "About the Artist")}
              </p>

              <h2 className="text-fluid-h2 font-serif text-[#faf7f2] mb-5 italic font-bold text-balance">
                Marina Martín Prieto
              </h2>

              <div className="w-20 h-1 bg-[#B8C5A8] rounded-full mb-6" aria-hidden="true" />

              <div className="space-y-5 text-[#eedbe1] text-sm sm:text-base font-body font-normal leading-relaxed max-w-[62ch]">
                <p>
                  {t(
                    <>Hola, mi nombre es <strong className="text-[#faf7f2] font-semibold">Marina Martín Prieto</strong> y tengo 26 años. Durante mis años formativos me he centrado principalmente en la <strong className="text-[#faf7f2] font-semibold">comprensión de la luz y el color</strong> como puedes ver en mi portfolio, pudiendo asegurar con certeza mi capacidad de <strong className="text-[#faf7f2] font-semibold">traducir las ideas en ilustraciones llenas de vida, movimiento y color</strong>.</>,
                    <>Hello, my name is <strong className="text-[#faf7f2] font-semibold">Marina Martín Prieto</strong> and I am 26 years old. During my formative years I have focused mainly on the <strong className="text-[#faf7f2] font-semibold">understanding of light and color</strong> as you can see in my portfolio, being able to assure with certainty my ability to <strong className="text-[#faf7f2] font-semibold">translate ideas into illustrations full of life, movement and color</strong>.</>
                  )}
                </p>
                <p>
                  {t(
                    <>A la hora de trabajar me gusta <strong className="text-[#faf7f2] font-semibold">mostrar el proceso de la ilustración</strong> para que el equipo pueda sugerir cambios con el objetivo de acercarse lo máximo posible a su visión, combinándolo con una <strong className="text-[#faf7f2] font-semibold">gran capacidad creativa para sorprender e inventar</strong>.</>,
                    <>When working I like to <strong className="text-[#faf7f2] font-semibold">showcase the illustration process</strong> so that the team can suggest changes with the aim of getting as close to their vision as possible, combining it with a <strong className="text-[#faf7f2] font-semibold">great creative capacity to surprise and innovate</strong>.</>
                  )}
                </p>
              </div>
            </div>

            {/* Action Buttons anchored cleanly below the bio */}
            <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-3 max-w-[62ch]">
              <button 
                type="button"
                onClick={downloadCV}
                className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 border border-white/30 hover:border-[#B8C5A8] bg-[#3b232a]/85 hover:bg-[#4e3139] text-[#faf7f2] hover:text-white text-xs font-sans uppercase tracking-[0.08em] px-4 py-3 font-bold transition-colors duration-200 rounded-xl cursor-pointer shadow-md active:scale-95 group min-h-[46px] backdrop-blur-md touch-manipulation whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8]"
                title={t("Descargar Curriculum Vitae en PDF", "Download Resume PDF")}
              >
                <Download size={15} className="text-[#B8C5A8] group-hover:translate-y-0.5 transition-transform shrink-0" aria-hidden="true" />
                <span>{t("Descargar CV", "Download CV")}</span>
              </button>

              <button 
                type="button"
                onClick={downloadPortfolio}
                className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 border border-white/30 hover:border-[#B8C5A8] bg-[#3b232a]/85 hover:bg-[#4e3139] text-[#faf7f2] hover:text-white text-xs font-sans uppercase tracking-[0.08em] px-4 py-3 font-bold transition-colors duration-200 rounded-xl cursor-pointer shadow-md active:scale-95 group min-h-[46px] backdrop-blur-md touch-manipulation whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8]"
                title={t("Descargar Dossier de Portfolio en PDF", "Download Portfolio Dossier PDF")}
              >
                <FileText size={15} className="text-[#B8C5A8] group-hover:translate-y-0.5 transition-transform shrink-0" aria-hidden="true" />
                <span>{t("Portfolio PDF", "Portfolio PDF")}</span>
              </button>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  const el = document.getElementById('contact');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    window.location.hash = '#contact';
                  }
                }}
                className="flex-1 min-w-[175px] inline-flex items-center justify-center gap-2 bg-[#faf7f2] hover:bg-[#B8C5A8] text-[#1a2216] hover:text-[#1a2216] text-xs font-sans uppercase tracking-[0.08em] px-5 py-3 font-extrabold transition-colors duration-200 rounded-xl cursor-pointer shadow-lg active:scale-95 group min-h-[46px] touch-manipulation whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                title={t("Ir a la sección de contacto", "Scroll to contact section")}
              >
                <span className="text-[#1a2216]">{t("Trabaja conmigo", "Work with me")}</span>
                <ArrowDown size={15} className="text-[#1a2216] group-hover:translate-y-0.5 transition-transform shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* FULL-WIDTH BALANCED BAND: Especialidades, Idiomas & Herramientas  */}
        {/* ================================================================= */}
        <div className="mb-14 sm:mb-20 glass-panel rounded-3xl p-6 sm:p-8 lg:p-10 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/50 to-transparent pointer-events-none z-20" aria-hidden="true" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch relative z-10">
            {/* Left Half: Core Specialties + Working Languages */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-6">
              <div>
                <p className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#B8C5A8] font-bold mb-4">
                  {t("Especialidades & Disciplinas", "Specialties & Disciplines")}
                </p>

                <div className="divide-y divide-white/10">
                  {specialties.map((spec, idx) => (
                    <div
                      key={spec.titleEs}
                      className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3.5"
                    >
                      <span
                        className="text-[11px] font-mono tabular-nums text-[#B8C5A8]/75 font-semibold pt-1.5 shrink-0 w-5"
                        aria-hidden="true"
                      >
                        0{idx + 1}
                      </span>
                      <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                        <span className="text-lg sm:text-[1.2rem] font-serif text-[#faf7f2] font-bold italic leading-snug">
                          {t(spec.titleEs, spec.titleEn)}
                        </span>
                        <span className="text-xs sm:text-sm font-body text-[#d9c4cb] leading-relaxed">
                          {t(spec.subEs, spec.subEn)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Working Languages integrated cleanly with balanced typographic rhythm */}
              <div className="pt-5 border-t border-white/12">
                <div className="flex items-center gap-2 text-[11px] font-sans uppercase tracking-[0.2em] text-[#B8C5A8] font-bold mb-3">
                  <Languages size={14} aria-hidden="true" />
                  <span>{t("Idiomas de Trabajo", "Working Languages")}</span>
                </div>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2.5">
                  <div className="px-3 py-2.5 rounded-xl bg-[#5D6E4D]/35 border border-[#B8C5A8]/40 text-center">
                    <span className="block text-sm font-serif italic font-bold text-[#faf7f2]">
                      {t("Español", "Spanish")}
                    </span>
                    <span className="block text-[11px] font-sans font-semibold text-[#B8C5A8] mt-0.5">
                      {t("Nativo", "Native")}
                    </span>
                  </div>
                  <div className="px-3 py-2.5 rounded-xl bg-white/[0.05] border border-white/12 text-center">
                    <span className="block text-sm font-serif italic font-bold text-[#faf7f2]">
                      {t("Inglés", "English")}
                    </span>
                    <span className="block text-[11px] font-sans font-medium text-[#d9c4cb] mt-0.5">
                      B2 {t("Profesional", "Prof.")}
                    </span>
                  </div>
                  <div className="px-3 py-2.5 rounded-xl bg-white/[0.05] border border-white/12 text-center">
                    <span className="block text-sm font-serif italic font-bold text-[#faf7f2]">
                      {t("Japonés", "Japanese")}
                    </span>
                    <span className="block text-[11px] font-sans font-medium text-[#d9c4cb] mt-0.5">
                      JLPT N5
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Half: Software Radar Chart */}
            <div className="lg:col-span-6 lg:border-l lg:border-white/12 lg:pl-10 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#B8C5A8] font-bold">
                  {t("Herramientas & Dominio Técnico", "Software & Technical Proficiency")}
                </p>
              </div>

              <div ref={chartWrapperRef} className="h-[300px] sm:h-[350px] lg:h-[390px] xl:h-[420px] w-full min-w-0 my-auto">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    cx="50%"
                    cy="50%"
                    outerRadius="76%"
                    margin={{ top: 18, right: 24, bottom: 18, left: 24 }}
                    data={skillsData}
                  >
                    <PolarGrid stroke="rgba(184, 197, 168, 0.28)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#B8C5A8', fontSize: 12, fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: 'rgba(56, 30, 38, 0.95)', borderColor: '#B8C5A8', color: '#faf7f2', borderRadius: '12px' }}
                      itemStyle={{ color: '#B8C5A8' }}
                    />
                    <Radar name={t("Habilidades", "Skills")} dataKey="A" stroke="#B8C5A8" strokeWidth={2} fill="#B8C5A8" fillOpacity={0.35} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* RESUME / EXPERIENCE SECTION: Symmetrical 2-Tier Architecture      */}
        {/* ================================================================= */}
        <div className="pt-12 sm:pt-16 border-t border-white/15 space-y-12 sm:space-y-14">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2">
            <div>
              <p className="text-xs font-sans uppercase tracking-[0.2em] text-[#B8C5A8] font-bold mb-2">
                {t("Trayectoria & Currículum", "Career & Resume")}
              </p>
              <h3 className="text-fluid-h3 font-serif text-[#faf7f2] font-bold italic text-balance">
                {t("Experiencia, Formación y Logros", "Experience, Education & Milestones")}
              </h3>
            </div>
            <p className="text-xs sm:text-sm font-body text-[#eedbe1] max-w-md font-normal leading-relaxed">
              {t(
                "Recorrido profesional combinando fundamentos plásticos tradicionales de Bellas Artes con producción digital avanzada para cine y medios audiovisuales.",
                "Professional path combining traditional Fine Arts plastic foundations with advanced digital production for cinema and audiovisual media."
              )}
            </p>
          </div>

          {/* Tier 1: Experiencia Profesional (3 Balanced Equal-Height Columns) */}
          <div>
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-8 h-8 rounded-lg bg-white/12 border border-white/20 backdrop-blur-md flex items-center justify-center text-[#B8C5A8] shrink-0">
                <Briefcase size={15} aria-hidden="true" />
              </div>
              <h4 className="text-xl font-serif text-[#faf7f2] font-bold italic">{t("Experiencia Profesional", "Professional Experience")}</h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
              {/* Job 1: Ilustradora Freelance */}
              <article className="moss-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden group hover:border-[#B8C5A8]/50 transition-all duration-300">
                <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/50 to-transparent pointer-events-none z-20" aria-hidden="true" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2 text-xs font-sans tabular-nums text-[#B8C5A8] font-semibold mb-3">
                    <span>{t("2022 — Presente", "2022 — Present")}</span>
                    <span className="text-[#d9c4cb]/85 font-medium">{t("Remoto", "Remote")}</span>
                  </div>
                  <h5 className="text-lg font-serif italic font-bold text-bone leading-snug mb-1">{t("Ilustradora Freelance", "Freelance Illustrator")}</h5>
                  <div className="text-[11px] uppercase tracking-[0.12em] text-[#d5decb] font-sans font-semibold mb-3">
                    {t("Autónoma · Encargos & Editorial", "Freelance · Commissions & Editorial")}
                  </div>
                  <p className="text-sm text-bone-muted font-normal leading-relaxed font-body mb-5">
                    {t(
                      <>Trabajo independiente y encargos personalizados. Creación de <strong className="text-bone font-semibold">ilustraciones para portadas de libros</strong>, diseño visual para una <strong className="text-bone font-semibold">asociación sin ánimo de lucro</strong> y gestión continua de <strong className="text-bone font-semibold">comisiones artísticas internacionales</strong>.</>,
                      <>Independent artwork and custom assignments. Creation of <strong className="text-bone font-semibold">book cover illustrations</strong>, visual design for a <strong className="text-bone font-semibold">non-profit association</strong>, and ongoing management of <strong className="text-bone font-semibold">international art commissions</strong>.</>
                    )}
                  </p>
                </div>
                <div className="pt-3.5 border-t border-white/10 relative z-10 text-xs font-sans font-medium text-[#d5decb]">
                  {t("Portadas de Libros · Ilustración Editorial · Comisiones", "Book Covers · Editorial Illustration · Commissions")}
                </div>
              </article>

              {/* Job 2: Artista Conceptual - Nocturnia Studios (Featured Card) */}
              <article className="rounded-3xl p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden group border border-[#B8C5A8]/55 bg-gradient-to-br from-[#4d6040]/80 via-[#3d4d32]/90 to-[#273421]/95 backdrop-blur-xl shadow-[0_20px_50px_rgba(20,30,18,0.45),inset_0_1.5px_2px_rgba(184,197,168,0.3)] hover:border-[#B8C5A8] transition-all duration-300">
                <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#B8C5A8]/70 to-transparent pointer-events-none z-20" aria-hidden="true" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2 text-xs font-sans tabular-nums text-[#B8C5A8] font-semibold mb-3">
                    <span>{t("Ago 2023 — Presente", "Aug 2023 — Present")}</span>
                    <span className="text-[#faf7f2] font-bold">★ {t("Rol destacado", "Featured role")}</span>
                  </div>
                  <h5 className="text-lg font-serif italic font-bold text-[#faf7f2] leading-snug mb-1">{t("Artista Conceptual", "Concept Artist")}</h5>
                  <div className="text-[11px] uppercase tracking-[0.12em] text-[#d5decb] font-sans font-semibold mb-3">
                    <a 
                      href="https://www.linkedin.com/company/nocturnia-studios/" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-[#B8C5A8] hover:text-[#ffd8dc] font-semibold transition-colors underline decoration-[#B8C5A8]/50 hover:decoration-[#ffd8dc]"
                    >
                      Nocturnia Studios ↗
                    </a>
                  </div>
                  <p className="text-sm text-[#eedbe1] font-normal leading-relaxed font-body mb-5">
                    {t(
                      <>Trabajo autónomo en remoto. Diseño y desarrollo visual de <strong className="text-white font-semibold">fondos, entornos y personajes</strong> utilizando <strong className="text-white font-semibold">Adobe Photoshop</strong> para <strong className="text-white font-semibold">proyectos cinematográficos</strong>.</>,
                      <>Freelance remote work. Design and visual development of <strong className="text-white font-semibold">backgrounds, environments and characters</strong> using <strong className="text-white font-semibold">Adobe Photoshop</strong> for <strong className="text-white font-semibold">cinematic projects</strong>.</>
                    )}
                  </p>
                </div>
                <div className="pt-3.5 border-t border-[#B8C5A8]/20 relative z-10 text-xs font-sans font-medium text-[#e4ebd9]">
                  {t("Personajes · Entornos & Props · Photoshop · Procreate", "Characters · Environments & Props · Photoshop · Procreate")}
                </div>
              </article>

              {/* Job 3: Azafata de Eventos, AULA */}
              <article className="md:col-span-2 lg:col-span-1 moss-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden group hover:border-[#B8C5A8]/50 transition-all duration-300">
                <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/50 to-transparent pointer-events-none z-20" aria-hidden="true" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2 text-xs font-sans tabular-nums text-[#B8C5A8] font-semibold mb-3">
                    <span>{t("Marzo 2023", "March 2023")}</span>
                    <span className="text-[#d9c4cb]/85 font-medium">Madrid</span>
                  </div>
                  <h5 className="text-lg font-serif italic font-bold text-bone leading-snug mb-1">{t("Azafata de Eventos, AULA", "Event Hostess, AULA")}</h5>
                  <div className="text-[11px] uppercase tracking-[0.12em] text-[#d5decb] font-sans font-semibold mb-3">
                    Lightbox Academy · Madrid
                  </div>
                  <p className="text-sm text-bone-muted font-normal leading-relaxed font-body mb-5">
                    {t(
                      <>Contrato de prácticas en Madrid. Asistencia y representación académica en el <strong className="text-bone font-semibold">Salón Internacional del Estudiante y la Oferta Educativa (AULA)</strong>, asesorando y orientando a futuros estudiantes de <strong className="text-bone font-semibold">artes digitales</strong>.</>,
                      <>Internship in Madrid. Attendance and academic representation at the <strong className="text-bone font-semibold">International Educational Opportunities Exhibition (AULA)</strong>, advising future students of <strong className="text-bone font-semibold">digital arts</strong>.</>
                    )}
                  </p>
                </div>
                <div className="pt-3.5 border-t border-white/10 relative z-10 text-xs font-sans font-medium text-[#d5decb]">
                  {t("Representación · Orientación Artística · AULA Madrid", "Representation · Artistic Guidance · AULA Madrid")}
                </div>
              </article>
            </div>
          </div>

          {/* ================================================================= */}
          {/* TIER 2: MIRRORED DUAL PILLARS (Educación & Reconocimientos 1:1)   */}
          {/* Both columns share identical header, 2 equal-height sub-cards,    */}
          {/* and matching density so both halves align row-for-row.            */}
          {/* ================================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Column Left: Educación & Formación */}
            <div className="moss-card rounded-3xl p-5 sm:p-6 flex flex-col gap-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/55 to-transparent pointer-events-none z-20" aria-hidden="true" />

              {/* Column Header */}
              <div className="relative z-10 flex items-center gap-3 border-b border-white/12 pb-3.5 shrink-0">
                <div className="w-9 h-9 rounded-xl bg-white/[0.08] border border-white/20 backdrop-blur-md flex items-center justify-center text-[#B8C5A8] shrink-0">
                  <GraduationCap size={17} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-xl font-serif text-bone font-bold italic leading-tight">
                    {t("Educación & Formación", "Education & Training")}
                  </h4>
                  <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-[#B8C5A8]/85">
                    {t("2 Titulaciones · Bellas Artes & Concept Art", "2 Degrees · Fine Arts & Concept Art")}
                  </span>
                </div>
              </div>

              {/* 2 Balanced Cards filling space evenly without dead gaps */}
              <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-rows-2 gap-4">
                {/* Degree 1: Lightbox Academy */}
                <article className="p-4 sm:p-5 rounded-2xl bg-white/[0.04] border border-white/12 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-sans text-[#B8C5A8] font-semibold">
                      <span className="uppercase tracking-[0.12em]">
                        {t("Máster / Especialización", "Master / Specialization")}
                      </span>
                      <span className="text-[#d9c4cb] tabular-nums font-medium">{t("2023 · Madrid", "2023 · Madrid")}</span>
                    </div>
                    <h5 className="text-lg font-serif italic font-bold text-bone leading-snug">
                      <a 
                        href="https://lboxacademy.es/" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-[#B8C5A8] hover:text-[#ffd8dc] font-bold transition-colors underline decoration-[#B8C5A8]/50 hover:decoration-[#ffd8dc]"
                      >
                        Lightbox Academy ↗
                      </a>
                    </h5>
                    <div className="text-[11px] uppercase tracking-[0.12em] text-[#d5decb] font-sans font-semibold">
                      {t("Especialización en Concept Art", "Specialization in Concept Art")}
                    </div>
                    <p className="text-sm text-bone-muted font-normal leading-relaxed font-body pt-1">
                      {t(
                        <>Especialización en <strong className="text-bone font-semibold">desarrollo visual</strong>: <strong className="text-bone font-semibold">diseño de personajes, entornos y props</strong>, <strong className="text-bone font-semibold">ilustración digital</strong>, <strong className="text-bone font-semibold">teoría del color e iluminación cinematográfica</strong>.</>,
                        <>Specialization in <strong className="text-bone font-semibold">visual development</strong>: <strong className="text-bone font-semibold">character design, environments and props</strong>, <strong className="text-bone font-semibold">digital illustration</strong>, <strong className="text-bone font-semibold">color theory and cinematic lighting</strong>.</>
                      )}
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-white/10 text-xs font-sans font-medium text-[#d5decb]">
                    {t("Concept Art · Ilustración Digital · Iluminación Cinematográfica", "Concept Art · Digital Illustration · Cinematic Lighting")}
                  </div>
                </article>

                {/* Degree 2: Universidad de Granada */}
                <article className="p-4 sm:p-5 rounded-2xl bg-white/[0.04] border border-white/12 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-sans text-[#B8C5A8] font-semibold">
                      <span className="uppercase tracking-[0.12em]">
                        {t("Grado Universitario", "University Degree")}
                      </span>
                      <span className="text-[#d9c4cb] tabular-nums font-medium">{t("2017 — 2021 · Granada", "2017 — 2021 · Granada")}</span>
                    </div>
                    <h5 className="text-lg font-serif italic font-bold text-bone leading-snug">
                      {t("Grado en Bellas Artes", "Degree in Fine Arts")}
                    </h5>
                    <div className="text-[11px] uppercase tracking-[0.12em] text-[#d5decb] font-sans font-semibold">
                      {t("Universidad de Granada", "University of Granada")}
                    </div>
                    <p className="text-sm text-bone-muted font-normal leading-relaxed font-body pt-1">
                      {t(
                        <>Cuatro años de <strong className="text-bone font-semibold">formación plástica integral</strong>: <strong className="text-bone font-semibold">dibujo del natural, pintura al óleo y acrílico, anatomía artística</strong>, <strong className="text-bone font-semibold">pensamiento visual crítico</strong> y <strong className="text-bone font-semibold">composición clásica</strong>.</>,
                        <>Four years of <strong className="text-bone font-semibold">comprehensive plastic training</strong>: <strong className="text-bone font-semibold">life drawing, oil & acrylic painting, artistic anatomy</strong>, <strong className="text-bone font-semibold">critical visual thinking</strong> and <strong className="text-bone font-semibold">classical composition</strong>.</>
                      )}
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-white/10 text-xs font-sans font-medium text-[#d5decb]">
                    {t("Dibujo del Natural · Pintura Tradicional · Anatomía & Composición", "Life Drawing · Traditional Painting · Anatomy & Composition")}
                  </div>
                </article>
              </div>
            </div>

            {/* Column Right: Reconocimientos & Premios */}
            <div className="rounded-3xl p-5 sm:p-6 flex flex-col gap-4 relative overflow-hidden border border-[#B8C5A8]/45 bg-gradient-to-br from-[#45583b]/65 via-[#35452f]/75 to-[#243020]/90 backdrop-blur-xl shadow-[0_24px_55px_rgba(20,32,18,0.45),inset_0_1.5px_1.5px_rgba(184,197,168,0.3)]">
              <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#B8C5A8]/70 to-transparent pointer-events-none z-20" aria-hidden="true" />

              {/* Column Header */}
              <div className="relative z-10 flex items-center gap-3 border-b border-white/12 pb-3.5 shrink-0">
                <div className="w-9 h-9 rounded-xl bg-white/[0.08] border border-white/20 backdrop-blur-md flex items-center justify-center text-[#B8C5A8] shrink-0">
                  <Trophy size={17} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-xl font-serif text-bone font-bold italic leading-tight">
                    {t("Reconocimientos & Premios", "Awards & Honors")}
                  </h4>
                  <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-[#B8C5A8]/85">
                    {t("2 Galardones Artísticos Oficiales", "2 Official Artistic Awards")}
                  </span>
                </div>
              </div>

              {/* 2 Balanced Cards with Full-Height Artwork Preview Panels */}
              <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-rows-2 gap-4">
                {/* Premio 1: Certamen Caja Rural Granada 2026 */}
                <article className="p-4 sm:p-5 rounded-2xl bg-white/[0.04] border border-white/12 grid grid-cols-1 sm:grid-cols-[1fr_144px] xl:grid-cols-[1fr_164px] gap-4 items-stretch">
                  <div className="flex flex-col justify-between gap-2 min-w-0">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-sans text-[#B8C5A8] font-semibold">
                        <span className="uppercase tracking-[0.12em] inline-flex items-center gap-1.5">
                          <Award size={12} aria-hidden="true" />
                          {t("Premio Joven", "Youth Prize")}
                        </span>
                        <span className="text-[#d9c4cb] tabular-nums font-medium">{t("Sep 2026 · Granada", "Sep 2026 · Granada")}</span>
                      </div>

                      <h5 className="text-lg font-serif italic font-bold text-bone leading-snug">
                        {t("Certamen de Pintura Rápida 2026", "2026 Quick Painting Contest")}
                      </h5>

                      <div className="text-[11px] uppercase tracking-[0.1em] text-[#B8C5A8] font-sans font-semibold leading-snug">
                        <a 
                          href="https://fundacioncrg.com/fundacion-caja-rural-granada-entrega-el-primer-premio-de-su-xviii-certamen-de-pintura-rapida-a-pepe-bonano/" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-[#B8C5A8] hover:text-[#ffd8dc] font-semibold transition-colors inline-block underline decoration-[#B8C5A8]/50 hover:decoration-[#ffd8dc]"
                          title={t("Ver enlace oficial en Fundación Caja Rural Granada", "View official link at Fundación Caja Rural Granada")}
                        >
                          Fundación Caja Rural Granada ↗
                        </a> · {t("Obra:", "Artwork:")} <span className="italic normal-case font-serif text-xs text-bone">«Plaza Berrocal»</span>
                      </div>
                    </div>

                    <p className="text-sm text-bone-muted font-normal leading-relaxed font-body">
                      {t(
                        <>Ganadora del <strong className="text-bone font-semibold">Premio Joven</strong> con mi cuadro <strong className="text-bone font-semibold">«Plaza Berrocal»</strong>, capturando la <strong className="text-bone font-semibold">luz, la memoria y la atmósfera</strong> de mi infancia en <strong className="text-bone font-semibold">Granada</strong>.</>,
                        <>Winner of the <strong className="text-bone font-semibold">Youth Prize</strong> with my painting <strong className="text-bone font-semibold">«Plaza Berrocal»</strong>, capturing the <strong className="text-bone font-semibold">light, memory and atmosphere</strong> of my childhood in <strong className="text-bone font-semibold">Granada</strong>.</>
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedAwardImage({
                      url: "/assets/aistudio/image_6f06c491.png",
                      titleEs: "«Plaza Berrocal» — Premio Joven 2026",
                      titleEn: "«Plaza Berrocal» — Youth Prize 2026",
                      subtitleEs: "Pintura al Aire Libre · Fundación Caja Rural Granada",
                      subtitleEn: "Plein Air Painting · Caja Rural Granada Foundation"
                    })}
                    className="relative w-full h-44 sm:h-full min-h-[156px] rounded-xl overflow-hidden border border-white/20 hover:border-[#B8C5A8] group/thumb cursor-pointer shadow-md transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] touch-manipulation"
                    title={t("Clic para ampliar fotografía de la obra", "Click to enlarge artwork photograph")}
                  >
                    <img 
                      src="/assets/aistudio/image_6f06c491.png" 
                      alt={t("Obra galardonada Plaza Berrocal", "Award-winning artwork Plaza Berrocal")}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-[50%_45%] group-hover/thumb:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover/thumb:bg-black/10 transition-colors flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full bg-black/65 backdrop-blur-sm border border-white/30 flex items-center justify-center text-bone group-hover/thumb:text-[#B8C5A8] group-hover/thumb:scale-110 transition-all shadow-md">
                        <ZoomIn size={14} aria-hidden="true" />
                      </div>
                    </div>
                    <span className="absolute bottom-1.5 right-1.5 text-[10px] font-sans font-semibold uppercase tracking-[0.1em] bg-black/75 text-bone px-2 py-0.5 rounded border border-white/10">
                      {t("Ampliar", "Zoom")}
                    </span>
                  </button>
                </article>

                {/* Premio 2: Speedpainting 2022 */}
                <article className="p-4 sm:p-5 rounded-2xl bg-white/[0.04] border border-white/12 grid grid-cols-1 sm:grid-cols-[1fr_144px] xl:grid-cols-[1fr_164px] gap-4 items-stretch">
                  <div className="flex flex-col justify-between gap-2 min-w-0">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-sans text-[#B8C5A8] font-semibold">
                        <span className="uppercase tracking-[0.12em] inline-flex items-center gap-1.5">
                          <Award size={12} aria-hidden="true" />
                          {t("1º Premio", "1st Prize")}
                        </span>
                        <span className="text-[#d9c4cb] tabular-nums font-medium">{t("Nov 2022 · Madrid", "Nov 2022 · Madrid")}</span>
                      </div>

                      <h5 className="text-lg font-serif italic font-bold text-bone leading-snug">
                        <a 
                          href="https://lboxacademy.es/eventos/entrega-del-premio-de-la-sexta-edicion-speed-painting-2022/" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-[#B8C5A8] hover:text-[#ffd8dc] font-bold transition-colors underline decoration-[#B8C5A8]/50 hover:decoration-[#ffd8dc]"
                        >
                          {t("VI Edición Speed Painting", "VI Speed Painting Edition")} ↗
                        </a>
                      </h5>

                      <div className="text-[11px] uppercase tracking-[0.12em] text-[#B8C5A8] font-sans font-semibold">
                        Lightbox Academy & NVIDIA
                      </div>
                    </div>

                    <p className="text-sm text-bone-muted font-normal leading-relaxed font-body">
                      {t(
                        <>Reto en directo de crear una <strong className="text-bone font-semibold">ilustración conceptual sobre el Japón medieval</strong> con un toque de fantasía en <strong className="text-bone font-semibold">tres horas</strong> bajo <strong className="text-bone font-semibold">estricto límite temporal</strong>.</>,
                        <>Live challenge to create a <strong className="text-bone font-semibold">concept illustration inspired by medieval Japan</strong> with a fantasy twist in <strong className="text-bone font-semibold">three hours</strong> under <strong className="text-bone font-semibold">strict time limit</strong>.</>
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedAwardImage({
                      url: "/assets/aistudio/concurso_speedpainting_4a4a4311.webp",
                      titleEs: "VI Edición Speed Painting — 1º Premio 2022",
                      titleEn: "VI Speed Painting Edition — 1st Prize 2022",
                      subtitleEs: "Ilustración Japón Medieval · Lightbox Academy & NVIDIA",
                      subtitleEn: "Medieval Japan Illustration · Lightbox Academy & NVIDIA"
                    })}
                    className="relative w-full h-44 sm:h-full min-h-[156px] rounded-xl overflow-hidden border border-white/20 hover:border-[#B8C5A8] group/thumb cursor-pointer shadow-md transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8] touch-manipulation"
                    title={t("Clic para ampliar fotografía de la obra", "Click to enlarge artwork photograph")}
                  >
                    <img 
                      src="/assets/aistudio/concurso_speedpainting_4a4a4311.webp" 
                      alt={t("Ilustración Ganadora Speed Painting 2022", "Winning Illustration Speed Painting 2022")}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-[56%_32%] group-hover/thumb:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover/thumb:bg-black/10 transition-colors flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full bg-black/65 backdrop-blur-sm border border-white/30 flex items-center justify-center text-bone group-hover/thumb:text-[#B8C5A8] group-hover/thumb:scale-110 transition-all shadow-md">
                        <ZoomIn size={14} aria-hidden="true" />
                      </div>
                    </div>
                    <span className="absolute bottom-1.5 right-1.5 text-[10px] font-sans font-semibold uppercase tracking-[0.1em] bg-black/75 text-bone px-2 py-0.5 rounded border border-white/10">
                      {t("Ampliar", "Zoom")}
                    </span>
                  </button>
                </article>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal para ampliar las fotos de los premios */}
      <AnimatePresence>
        {expandedAwardImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setExpandedAwardImage(null)}
            className="fixed inset-0 z-[90] bg-black/90 backdrop-blur-md flex flex-col justify-start sm:justify-center items-center overflow-y-auto cursor-zoom-out pt-[max(env(safe-area-inset-top),1.25rem)] pb-[max(env(safe-area-inset-bottom),1.25rem)] pl-[max(env(safe-area-inset-left),0.75rem)] pr-[max(env(safe-area-inset-right),0.75rem)] sm:p-6 md:p-8"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 15 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="my-auto relative max-w-4xl w-full max-h-[calc(100dvh-2.5rem)] glass-panel rounded-2xl sm:rounded-3xl p-3 sm:p-6 border border-white/20 shadow-[0_25px_70px_rgba(0,0,0,0.9)] flex flex-col items-center cursor-default overflow-hidden shrink-0"
            >
              {/* Close button */}
              <button
                type="button"
                onClick={() => setExpandedAwardImage(null)}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-black/75 hover:bg-[#5b6c4b] border border-white/20 text-bone hover:text-white flex items-center justify-center transition-all duration-200 cursor-pointer shadow-lg touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C5A8]"
                title={t("Cerrar ampliación (Esc)", "Close image (Esc)")}
                aria-label={t("Cerrar ampliación", "Close image")}
              >
                <X size={20} />
              </button>

              {/* Large Image */}
              <div className="relative w-full max-h-[55dvh] sm:max-h-[64dvh] rounded-xl sm:rounded-2xl overflow-hidden border border-white/10 bg-black/60 flex items-center justify-center">
                <img
                  src={expandedAwardImage.url}
                  alt={t(expandedAwardImage.titleEs, expandedAwardImage.titleEn)}
                  className="award-lightbox-img w-full h-full max-h-[55dvh] sm:max-h-[64dvh] object-contain rounded-xl sm:rounded-2xl"
                />
              </div>

              {/* Image Info & Caption */}
              <div className="w-full pt-3 sm:pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-white/10 mt-3 sm:mt-4">
                <div className="min-w-0">
                  <h4 className="text-base sm:text-lg font-serif italic font-bold text-bone">
                    {t(expandedAwardImage.titleEs, expandedAwardImage.titleEn)}
                  </h4>
                  <p className="text-xs font-sans font-medium text-[#B8C5A8]">
                    {t(expandedAwardImage.subtitleEs, expandedAwardImage.subtitleEn)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setExpandedAwardImage(null)}
                  className="text-xs font-sans font-bold uppercase tracking-[0.08em] text-[#B8C5A8] hover:text-white px-4 min-h-[44px] rounded-xl bg-white/[0.06] border border-white/15 transition-colors cursor-pointer shrink-0 touch-manipulation"
                >
                  {t("Cerrar", "Close")}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
