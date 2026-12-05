import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  MapPin,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../i18n/translations';
import { SearchBar } from '../components/SearchBar';
import { CategoryIcon } from '../components/CategoryIcon';
import { ProfessionalCard } from '../components/ProfessionalCard';
import { AdMedia } from '../components/AdMedia';
import { ProfessionalSummary } from '../types';
import imgEducationTraining from '../assets/images/category_education_training.jpg';
import imgJobSeeker from '../assets/images/category_job_seeker.jpg';
import imgTechDigital from '../assets/images/category_tech_digital_1795606911567.jpg';
import imgConstructionCraft from '../assets/images/category_construction_craft_1795606912005.jpg';
import imgHrCorporate from '../assets/images/category_hr_corporate.jpg';
import imgHomeServices from '../assets/images/category_home_services_1795606910841.jpg';
import imgMedicalCare from '../assets/images/category_medical_care_1795606911433.jpg';
import heroBackdropBanner from '../assets/images/hero_india_professionals_1795606910070.jpg';

const HERO_CATEGORY_SLIDES = [
  {
    slug: 'education-training',
    targetUrl: '/find?category=education-training',
    image: imgEducationTraining,
    labelEn: 'Tutor',
    labelHi: 'ट्यूटर',
    titleEn: 'Home Tutors & Educators',
    titleHi: 'होम ट्यूटर एवं शिक्षक',
    subEn: 'School Teachers, Home Tutors, Coaching & Trainers',
    subHi: 'स्कूल शिक्षक, होम ट्यूटर, कोचिंग और प्रशिक्षक',
  },
  {
    slug: 'job-seeker',
    targetUrl: '/jobs',
    image: imgJobSeeker,
    labelEn: 'Jobs',
    labelHi: 'नौकरी',
    titleEn: 'Job Seekers & Careers',
    titleHi: 'नौकरी खोजें और CV भेजें',
    subEn: 'Search Open Roles & Drop Your CV Directly',
    subHi: 'उपलब्ध पद खोजें और सीधे अपना CV अपलोड करें',
  },
  {
    slug: 'technology-digital',
    targetUrl: '/find?category=technology-digital',
    image: imgTechDigital,
    labelEn: 'IT',
    labelHi: 'आईटी',
    titleEn: 'IT & Digital Experts',
    titleHi: 'आईटी एवं डिजिटल सेवाएं',
    subEn: 'Software Developers, Designers & IT Technicians',
    subHi: 'सॉफ्टवेयर डेवलपर, डिज़ाइनर और कंप्यूटर तकनीशियन',
  },
  {
    slug: 'construction-labour',
    targetUrl: '/find?category=construction-labour',
    image: imgConstructionCraft,
    labelEn: 'Build',
    labelHi: 'निर्माण',
    titleEn: 'Construction & Contractors',
    titleHi: 'निर्माण एवं ठेकेदार सेवाएं',
    subEn: 'Civil Engineers, Architects, Masons & Painters',
    subHi: 'सिविल इंजीनियर, वास्तुकार, राजमिस्त्री और पेंटर',
  },
  {
    slug: 'office-corporate',
    targetUrl: '/find?category=office-corporate',
    image: imgHrCorporate,
    labelEn: 'HR',
    labelHi: 'एचआर',
    titleEn: 'HR & Corporate Talent',
    titleHi: 'एचआर एवं कॉर्पोरेट सेवाएं',
    subEn: 'HR Executives, Managers, Accountants & Consultants',
    subHi: 'एचआर एग्जीक्यूटिव, मैनेजर, अकाउंटेंट और सलाहकार',
  },
];

const SPOTLIGHTS = [
  {
    slug: 'home-services',
    image: imgHomeServices,
    titleEn: 'Home Repairs & Maintenance',
    titleHi: 'घरेलू मरम्मत एवं रखरखाव',
    descEn: 'Electricians, Plumbers, AC Technicians, Carpenters & Cooks.',
    descHi: 'बिजली मिस्त्री, प्लंबर, एसी तकनीशियन, बढ़ई और रसोइया।',
  },
  {
    slug: 'technology-digital',
    image: imgTechDigital,
    titleEn: 'Technology & Digital Talent',
    titleHi: 'तकनीकी एवं डिजिटल सेवाएं',
    descEn: 'Web Developers, Graphic Designers, Computer Technicians & Marketers.',
    descHi: 'वेब डेवलपर, ग्राफिक डिज़ाइनर, कंप्यूटर तकनीशियन और डिजिटल मार्केटर।',
  },
  {
    slug: 'medical-healthcare',
    image: imgMedicalCare,
    titleEn: 'Medical & Healthcare Support',
    titleHi: 'चिकित्सा एवं स्वास्थ्य देखभाल',
    descEn: 'Family Doctors, Nurses, Physiotherapists & Home Caregivers.',
    descHi: 'डॉक्टर, नर्स, फिजियोथेरेपिस्ट और घरेलू देखभालकर्ता।',
  },
  {
    slug: 'construction-labour',
    image: imgConstructionCraft,
    titleEn: 'Construction & Interior Craft',
    titleHi: 'निर्माण एवं इंटीरियर विशेषज्ञ',
    descEn: 'Architects, Civil Engineers, Interior Designers, Masons & Tile Fitters.',
    descHi: 'आर्किटेक्ट, सिविल इंजीनियर, इंटीरियर डिज़ाइनर और राजमिस्त्री।',
  },
];

const POPULAR_SUGGESTIONS = [
  { slug: 'electrician', en: 'Electrician', hi: 'बिजली मिस्त्री' },
  { slug: 'plumber', en: 'Plumber', hi: 'प्लंबर' },
  { slug: 'ac-technician', en: 'AC Repair', hi: 'एसी मिस्त्री' },
  { slug: 'carpenter', en: 'Carpenter', hi: 'बढ़ई' },
  { slug: 'doctor', en: 'Doctor', hi: 'डॉक्टर' },
  { slug: 'home-tutor', en: 'Home Tutor', hi: 'होम ट्यूटर' },
  { slug: 'cook', en: 'Cook', hi: 'रसोइया' },
  { slug: 'driver', en: 'Driver', hi: 'ड्राइवर' },
  { slug: 'tailor', en: 'Tailor', hi: 'दर्जी' },
  { slug: 'painter', en: 'Painter', hi: 'पेंटर' },
  { slug: 'web-developer', en: 'Web Developer', hi: 'वेब डेवलपर' },
  { slug: 'chartered-accountant', en: 'CA / Tax', hi: 'चार्टर्ड अकाउंटेंट' },
];

export const HomePage: React.FC = () => {
  const {
    lang,
    bootstrap,
    loadingBootstrap,
    bootstrapError,
    refreshBootstrap,
    navigate,
    setSelectedCity,
  } = useApp();
  const t = getCopy(lang);
  const [featuredPros, setFeaturedPros] = useState<ProfessionalSummary[]>([]);
  const [loadingPros, setLoadingPros] = useState(true);
  const [prosError, setProsError] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [bannerPaused, setBannerPaused] = useState(false);

  const loadFeaturedPros = () => {
    setLoadingPros(true);
    setProsError(false);
    fetch('/api/professionals?sort=rating')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((rows: ProfessionalSummary[]) => {
        if (Array.isArray(rows)) {
          setFeaturedPros(rows.slice(0, 6));
        }
      })
      .catch(() => {
        setProsError(true);
      })
      .finally(() => {
        setLoadingPros(false);
      });
  };

  useEffect(() => {
    if (bannerPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_CATEGORY_SLIDES.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [bannerPaused]);

  useEffect(() => {
    loadFeaturedPros();
  }, []);

  const heroTitle = bootstrap?.content?.hero_title?.[lang] || t.hero.title;
  const heroSubtitle = bootstrap?.content?.hero_subtitle?.[lang] || t.hero.subtitle;
  const tagline = bootstrap?.content?.tagline?.[lang] || t.tagline;
  const primaryBanner = bootstrap?.advertisements?.[0];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-[#FFFDF9] dark:border-stone-800 dark:bg-[#10141C]">
        {/* Soft Light Editorial Backdrop Banner */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none select-none">
          <img
            src={heroBackdropBanner}
            alt=""
            className="h-full w-full object-cover object-center opacity-22 sm:opacity-28 dark:opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#FFFDF9]/94 via-white/84 to-orange-50/72 dark:from-[#0B0E14]/94 dark:via-[#10141C]/88 dark:to-[#131720]/84" />
          <div className="absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-orange-200/35 blur-3xl dark:bg-orange-600/10" />
          <div className="absolute -bottom-24 right-1/4 h-80 w-80 rounded-full bg-amber-100/45 blur-3xl dark:bg-teal-600/10" />
        </div>
        <div className="bg-warm-grid absolute inset-0 pointer-events-none opacity-45" />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Column */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-bold text-orange-800 dark:border-orange-800/60 dark:bg-orange-950/50 dark:text-orange-300">
                <Sparkles className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
                <span>{tagline}</span>
              </div>

              <h1 className="mt-4 max-w-2xl font-display text-3xl font-extrabold leading-[1.15] tracking-tight text-stone-950 sm:text-4xl lg:text-[2.65rem] dark:text-white">
                {heroTitle}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg dark:text-stone-300">
                {heroSubtitle}
              </p>

              {/* Main Search Engine */}
              <div className="mt-6">
                <SearchBar />
              </div>

              {/* Quick-Tap Popular Services */}
              <div className="mt-5">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  {t.hero.popularSearches}
                </span>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SUGGESTIONS.map((item) => (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => navigate(`/find?q=${encodeURIComponent(item.en)}`)}
                      className="rounded-full border border-stone-200 bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-stone-800 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-800 transition-colors dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:border-orange-600 dark:hover:text-orange-300 whitespace-nowrap"
                    >
                      {lang === 'hi' ? item.hi : item.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: 5-Category Multi-Image Banner Showcase */}
            <div className="lg:col-span-5">
              <div
                onMouseEnter={() => setBannerPaused(true)}
                onMouseLeave={() => setBannerPaused(false)}
                className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-lg dark:border-stone-800 dark:bg-[#131720]"
              >
                {/* Main Active Category Visual */}
                {(() => {
                  const slide = HERO_CATEGORY_SLIDES[activeSlide];
                  return (
                    <div className="relative h-[240px] sm:h-[265px] w-full overflow-hidden bg-stone-900">
                      <img
                        key={slide.slug}
                        src={slide.image}
                        alt={lang === 'hi' ? slide.titleHi : slide.titleEn}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/35 to-transparent" />

                      <div className="absolute left-3.5 top-3.5 rounded-full bg-stone-950/75 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                        {activeSlide + 1} / {HERO_CATEGORY_SLIDES.length} ·{' '}
                        {lang === 'hi' ? 'प्रमुख श्रेणी' : 'TOP SECTOR'}
                      </div>

                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white">
                        <div className="min-w-0">
                          <h2 className="truncate font-display text-lg font-extrabold text-white">
                            {lang === 'hi' ? slide.titleHi : slide.titleEn}
                          </h2>
                          <p className="mt-0.5 truncate text-xs text-stone-200">
                            {lang === 'hi' ? slide.subHi : slide.subEn}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(slide.targetUrl)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-500 transition-colors"
                        >
                          <span>{lang === 'hi' ? 'देखें' : 'Explore'}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* 5-Category Thumbnail Selector */}
                <div className="grid grid-cols-5 gap-1.5 border-t border-stone-100 bg-[#FAF8F5] p-2.5 dark:border-stone-800 dark:bg-[#0B0E14]">
                  {HERO_CATEGORY_SLIDES.map((slide, idx) => {
                    const isActive = idx === activeSlide;
                    return (
                      <button
                        key={slide.slug}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        className={`group flex flex-col items-center overflow-hidden rounded-xl border p-1 transition-all ${
                          isActive
                            ? 'border-orange-500 bg-white shadow-sm ring-1 ring-orange-500/40 dark:bg-stone-800'
                            : 'border-stone-200 bg-white/70 opacity-75 hover:opacity-100 hover:border-orange-300 dark:border-stone-800 dark:bg-stone-900'
                        }`}
                      >
                        <img
                          src={slide.image}
                          alt={lang === 'hi' ? slide.labelHi : slide.labelEn}
                          className="h-11 w-full rounded-lg object-cover"
                        />
                        <span
                          className={`mt-1 truncate text-[10px] font-bold ${
                            isActive
                              ? 'text-orange-700 dark:text-orange-400'
                              : 'text-stone-600 dark:text-stone-400'
                          }`}
                        >
                          {lang === 'hi' ? slide.labelHi : slide.labelEn}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-stone-200 bg-white p-3.5 dark:border-stone-800 dark:bg-[#131720]">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div>
                      <p className="font-mono-num text-lg font-extrabold text-stone-950 dark:text-white">
                        {bootstrap?.stats.totalCategories ?? 13}
                      </p>
                      <p className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
                        {t.stats.categories}
                      </p>
                    </div>
                    <div className="border-x border-stone-100 dark:border-stone-800">
                      <p className="font-mono-num text-lg font-extrabold text-orange-600 dark:text-orange-400">
                        {bootstrap?.stats.totalOccupations ?? 125}+
                      </p>
                      <p className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
                        {t.stats.occupations}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono-num text-lg font-extrabold text-teal-700 dark:text-teal-400">
                        {bootstrap?.stats.totalCities ?? 10}+
                      </p>
                      <p className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
                        {t.stats.cities}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Popular Cities Quick Strip */}
          {bootstrap && bootstrap.cities.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-5 dark:border-stone-800/80">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 dark:text-stone-400 mr-1">
                <MapPin className="h-3.5 w-3.5 text-orange-600" />
                {lang === 'hi' ? 'प्रमुख शहर:' : 'Explore by City:'}
              </span>
              {bootstrap.cities.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setSelectedCity(c);
                    navigate(`/find?city=${encodeURIComponent(c)}`);
                  }}
                  className="rounded-lg bg-[#FAF8F5] border border-stone-200 px-2.5 py-1 text-xs font-semibold text-stone-700 hover:border-orange-400 hover:text-orange-700 transition-colors dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:text-orange-300"
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 13 Core Service Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              {lang === 'hi' ? 'संपूर्ण सेवा निर्देशिका' : 'COMPLETE SERVICE DIRECTORY'}
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-stone-950 sm:text-3xl dark:text-white">
              {t.sections.exploreCategories}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-stone-600 sm:text-base dark:text-stone-400">
              {t.sections.exploreCategoriesSub}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/occupations')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-stone-800 hover:border-orange-400 dark:border-stone-700 dark:bg-[#131720] dark:text-stone-200 whitespace-nowrap"
            >
              <span>{t.sections.viewAllOccupations}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/categories')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-orange-700 hover:text-orange-800 dark:text-orange-400 whitespace-nowrap"
            >
              <span>{t.sections.viewAllCategories}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {loadingBootstrap && !bootstrap ? (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-40 animate-pulse rounded-2xl border border-stone-200 bg-white/70 p-5 dark:border-stone-800 dark:bg-[#131720]/70"
              />
            ))}
          </div>
        ) : bootstrap && bootstrap.categories.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {bootstrap.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(`/find?category=${encodeURIComponent(cat.slug)}`)}
                className="group flex flex-col items-start rounded-2xl border border-stone-200 bg-white p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md dark:border-stone-800 dark:bg-[#131720] dark:hover:border-orange-700"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-orange-50 shadow-sm dark:border-stone-700 dark:bg-stone-800">
                    <CategoryIcon
                      slug={cat.slug}
                      name={cat.icon}
                      alt={lang === 'hi' ? cat.nameHi : cat.nameEn}
                      className="h-full w-full transition-transform duration-200 group-hover:scale-105"
                    />
                  </span>
                  <span className="rounded-md bg-[#FAF8F5] px-2 py-0.5 font-mono-num text-xs font-bold text-stone-500 dark:bg-stone-800 dark:text-stone-400">
                    {cat.code}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-extrabold text-stone-950 dark:text-white">
                  {lang === 'hi' ? cat.nameHi : cat.nameEn}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                  {lang === 'hi' ? cat.descriptionHi : cat.descriptionEn}
                </p>
                <p className="mt-3 text-xs font-semibold text-stone-500 dark:text-stone-400 tabular-nums">
                  {cat.occupationCount || 0}{' '}
                  {lang === 'hi' ? 'व्यवसाय' : 'occupations'} ·{' '}
                  <span className="text-teal-700 dark:text-teal-400">
                    {cat.professionalCount || 0} {lang === 'hi' ? 'सक्रिय' : 'active'}
                  </span>
                </p>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/90 p-5 sm:flex-row sm:items-center dark:border-amber-800/50 dark:bg-amber-950/30">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="text-sm font-bold text-stone-900 dark:text-white">
                  {lang === 'hi'
                    ? 'डेटाबेस से श्रेणियाँ लोड नहीं हो सकीं'
                    : 'Unable to load service categories from MongoDB'}
                </p>
                <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-300">
                  {bootstrapError ||
                    'Please ensure MongoDB Atlas Network Access allows your current IP address.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                refreshBootstrap();
                loadFeaturedPros();
              }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{lang === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}</span>
            </button>
          </div>
        )}
      </section>

      {/* Featured & Top-Rated Professionals */}
      <section className="border-y border-stone-200 bg-white py-14 dark:border-stone-800 dark:bg-[#10141C]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'एडमिन द्वारा सत्यापित' : 'ADMIN-VERIFIED PROFESSIONALS'}
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-stone-950 sm:text-3xl dark:text-white">
                {t.sections.featuredPros}
              </h2>
              <p className="mt-1.5 text-sm text-stone-600 sm:text-base dark:text-stone-400">
                {t.sections.featuredProsSub}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/find')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-stone-800 dark:bg-orange-600 dark:hover:bg-orange-700 whitespace-nowrap shrink-0"
            >
              <span>{t.sections.browseAllPros}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {loadingPros && featuredPros.length === 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-52 animate-pulse rounded-2xl border border-stone-200 bg-stone-100/70 p-5 dark:border-stone-800 dark:bg-stone-900/50"
                />
              ))}
            </div>
          ) : featuredPros.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featuredPros.map((pro) => (
                <ProfessionalCard key={pro.id} pro={pro} />
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-stone-200 bg-[#FAF8F5] p-5 sm:flex-row sm:items-center dark:border-stone-800 dark:bg-[#131720]">
              <p className="text-sm text-stone-600 dark:text-stone-300">
                {prosError
                  ? lang === 'hi'
                    ? 'सत्यापित पेशेवरों की सूची अभी लोड नहीं हो सकी। कृपया डेटाबेस कनेक्शन जांचें।'
                    : 'Featured professionals could not be fetched while the database connection is unavailable.'
                  : lang === 'hi'
                    ? 'अभी कोई पेशेवर सूचीबद्ध नहीं है।'
                    : 'No verified professionals found right now.'}
              </p>
              <button
                type="button"
                onClick={loadFeaturedPros}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{lang === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Sector Spotlights */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-stone-950 sm:text-3xl dark:text-white">
          {t.sections.spotlightsTitle}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-stone-600 sm:text-base dark:text-stone-400">
          {t.sections.spotlightsSub}
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SPOTLIGHTS.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => navigate(`/find?category=${item.slug}`)}
              className="group overflow-hidden rounded-2xl border border-stone-200 bg-white text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-stone-800 dark:bg-[#131720]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-stone-200 dark:bg-stone-800">
                <img
                  src={item.image}
                  alt={lang === 'hi' ? item.titleHi : item.titleEn}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <h3 className="font-display text-base font-extrabold text-stone-950 dark:text-white">
                  {lang === 'hi' ? item.titleHi : item.titleEn}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                  {lang === 'hi' ? item.descHi : item.descEn}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* How It Works & Provider Onboarding CTA */}
      <section className="border-t border-stone-200 bg-white py-14 dark:border-stone-800 dark:bg-[#10141C]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-stone-950 sm:text-3xl dark:text-white">
            {t.sections.howItWorks}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: <Search className="h-5 w-5" />,
                title: t.sections.step1Title,
                desc: t.sections.step1Desc,
              },
              {
                icon: <Star className="h-5 w-5" />,
                title: t.sections.step2Title,
                desc: t.sections.step2Desc,
              },
              {
                icon: <PhoneCall className="h-5 w-5" />,
                title: t.sections.step3Title,
                desc: t.sections.step3Desc,
              },
            ].map((step) => (
              <div
                key={step.title}
                className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-6 dark:border-stone-800 dark:bg-[#131720]"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-700 dark:bg-orange-950/70 dark:text-orange-400">
                  {step.icon}
                </span>
                <h3 className="mt-4 font-display text-lg font-extrabold text-stone-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Admin-Managed Promotional Banner */}
          {primaryBanner && (
            <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl bg-stone-900 p-7 text-white lg:flex-row lg:items-center sm:p-10 dark:bg-gradient-to-r dark:from-stone-900 dark:to-[#1B2230] dark:border dark:border-stone-800">
              <div className="max-w-2xl flex-1">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-600/20 px-3 py-1 text-xs font-bold text-orange-400">
                  <Wrench className="h-3.5 w-3.5" />
                  <span>{lang === 'hi' ? 'सेवा प्रदाताओं के लिए' : 'FOR SERVICE PROVIDERS'}</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-extrabold sm:text-2xl">
                  {lang === 'hi' ? primaryBanner.titleHi : primaryBanner.titleEn}
                </h3>
                <p className="mt-2 text-sm text-stone-300 sm:text-base">
                  {lang === 'hi' ? primaryBanner.subtitleHi : primaryBanner.subtitleEn}
                </p>
                <button
                  type="button"
                  onClick={() => navigate(primaryBanner.targetUrl || '/register-professional')}
                  className="mt-5 rounded-xl bg-orange-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-orange-700 transition-colors whitespace-nowrap shrink-0"
                >
                  {lang === 'hi' ? 'अभी जुड़ें' : 'Register Your Service'}
                </button>
              </div>

              {(primaryBanner.videoUrl || primaryBanner.imageUrl) && (
                <AdMedia
                  videoUrl={primaryBanner.videoUrl}
                  imageUrl={primaryBanner.imageUrl}
                  title={lang === 'hi' ? primaryBanner.titleHi : primaryBanner.titleEn}
                  className="h-48 w-full rounded-2xl border border-stone-700/70 lg:w-80 shrink-0"
                />
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
