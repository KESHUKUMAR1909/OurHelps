import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../i18n/translations';
import { SearchBar } from '../components/SearchBar';
import { CategoryIcon } from '../components/CategoryIcon';
import { ProfessionalCard } from '../components/ProfessionalCard';
import { ProfessionalSummary } from '../types';

const HERO_IMAGE = '/src/assets/images/hero_india_professionals_1795606910070.jpg';

const SPOTLIGHTS = [
  {
    slug: 'home-services',
    image: '/src/assets/images/category_home_services_1795606910841.jpg',
    titleEn: 'Home Repairs & Maintenance',
    titleHi: 'घरेलू मरम्मत एवं रखरखाव',
    descEn: 'Electricians, Plumbers, AC Technicians, Carpenters & Cooks.',
    descHi: 'बिजली मिस्त्री, प्लंबर, एसी तकनीशियन, बढ़ई और रसोइया।',
  },
  {
    slug: 'technology-digital',
    image: '/src/assets/images/category_tech_digital_1795606911567.jpg',
    titleEn: 'Technology & Digital Talent',
    titleHi: 'तकनीकी एवं डिजिटल सेवाएं',
    descEn: 'Web Developers, Graphic Designers, Computer Technicians & Marketers.',
    descHi: 'वेब डेवलपर, ग्राफिक डिज़ाइनर, कंप्यूटर तकनीशियन और डिजिटल मार्केटर।',
  },
  {
    slug: 'medical-healthcare',
    image: '/src/assets/images/category_medical_care_1795606911433.jpg',
    titleEn: 'Medical & Healthcare Support',
    titleHi: 'चिकित्सा एवं स्वास्थ्य देखभाल',
    descEn: 'Family Doctors, Nurses, Physiotherapists & Home Caregivers.',
    descHi: 'डॉक्टर, नर्स, फिजियोथेरेपिस्ट और घरेलू देखभालकर्ता।',
  },
  {
    slug: 'construction-labour',
    image: '/src/assets/images/category_construction_craft_1795606912005.jpg',
    titleEn: 'Construction & Interior Craft',
    titleHi: 'निर्माण एवं इंटीरियर विशेषज्ञ',
    descEn: 'Architects, Civil Engineers, Interior Designers, Masons & Tile Fitters.',
    descHi: 'आर्किटेक्ट, सिविल इंजीनियर, इंटीरियर डिज़ाइनर और राजमिस्त्री।',
  },
];

const POPULAR_SUGGESTIONS = [
  { slug: 'electrician', en: 'Electrician', hi: 'बिजली मिस्त्री' },
  { slug: 'plumber', en: 'Plumber', hi: 'प्लंबर' },
  { slug: 'carpenter', en: 'Carpenter', hi: 'बढ़ई' },
  { slug: 'school-teacher', en: 'Teacher', hi: 'शिक्षक' },
  { slug: 'driver', en: 'Driver', hi: 'चालक' },
  { slug: 'cook', en: 'Cook', hi: 'रसोइया' },
  { slug: 'doctor', en: 'Doctor', hi: 'डॉक्टर' },
  { slug: 'tailor', en: 'Tailor', hi: 'दर्जी' },
  { slug: 'painter', en: 'Painter', hi: 'पेंटर' },
  { slug: 'computer-technician', en: 'Computer Technician', hi: 'कंप्यूटर तकनीशियन' },
  { slug: 'housekeeping-staff', en: 'Housekeeping Staff', hi: 'हाउसकीपिंग' },
  { slug: 'security-guard', en: 'Security Guard', hi: 'सुरक्षा गार्ड' },
];

export const HomePage: React.FC = () => {
  const { lang, bootstrap, navigate } = useApp();
  const t = getCopy(lang);
  const [featuredPros, setFeaturedPros] = useState<ProfessionalSummary[]>([]);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/professionals?sort=rating')
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: ProfessionalSummary[]) => {
        if (active && Array.isArray(rows)) {
          setFeaturedPros(rows.slice(0, 6));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const heroTitle =
    bootstrap?.content?.hero_title?.[lang] || t.hero.title;
  const heroSubtitle =
    bootstrap?.content?.hero_subtitle?.[lang] || t.hero.subtitle;
  const tagline =
    bootstrap?.content?.tagline?.[lang] || t.tagline;

  const primaryBanner = bootstrap?.advertisements?.[0];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-blue-50 via-white to-indigo-50/70 dark:border-slate-800 dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950/30">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            {/* Left Column: Headline & Search Engine */}
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-sm font-semibold text-blue-700 dark:text-indigo-300">
                {tagline}
              </p>

              <h1
                className="mt-3 font-display font-extrabold tracking-tight text-slate-950 dark:text-white"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                  lineHeight: 1.1,
                  textWrap: 'balance',
                }}
              >
                {heroTitle}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                {heroSubtitle}
              </p>

              <div className="mt-7">
                <SearchBar />
              </div>

              {/* Popular Searches */}
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {t.hero.popularSearches}
                </span>
                {POPULAR_SUGGESTIONS.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() =>
                      navigate(`/find?q=${encodeURIComponent(item.en)}`)
                    }
                    className="font-medium text-blue-700 underline-offset-4 hover:underline dark:text-indigo-300 whitespace-nowrap"
                  >
                    {lang === 'hi' ? item.hi : item.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: Editorial Hero Image */}
            <div className="lg:col-span-5 flex items-stretch">
              <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm dark:border-slate-800 dark:bg-slate-900 min-h-[260px] lg:min-h-[380px]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMAGE}
                    alt="Skilled Indian professionals across home, engineering, and business services"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-center text-white">
                    <ShieldCheck className="h-12 w-12 mb-3 opacity-90" />
                    <p className="font-display text-xl font-bold">OURHELPS.COM</p>
                    <p className="mt-1 text-sm text-blue-100">{tagline}</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-5 text-white">
                  <div className="flex items-center gap-2 text-xs font-medium text-blue-200">
                    <CheckCircle2 className="h-4 w-4 text-blue-400" />
                    <span>
                      {lang === 'hi'
                        ? 'सत्यापित कारीगर और प्रोफेशनल्स · भारत के प्रमुख शहर'
                        : 'Admin-Verified Profiles · Direct Call & WhatsApp'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column KPI Strip directly below hero */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-slate-200/80 pt-8 sm:grid-cols-4 dark:border-slate-800">
            <div>
              <p className="font-mono-num text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                {bootstrap?.stats.totalCategories ?? 12}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600 sm:text-sm dark:text-slate-400">
                {t.stats.categories}
              </p>
            </div>
            <div>
              <p className="font-mono-num text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                {bootstrap?.stats.totalOccupations ?? 124}+
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600 sm:text-sm dark:text-slate-400">
                {t.stats.occupations}
              </p>
            </div>
            <div>
              <p className="font-mono-num text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                {bootstrap?.stats.totalProfessionals ?? 12}+
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600 sm:text-sm dark:text-slate-400">
                {t.stats.professionals}
              </p>
            </div>
            <div>
              <p className="font-mono-num text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                {bootstrap?.stats.totalCities ?? 10}+
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600 sm:text-sm dark:text-slate-400">
                {t.stats.cities}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* All 12 Service Categories Grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
              {t.sections.exploreCategories}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-400">
              {t.sections.exploreCategoriesSub}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/occupations')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <span>{t.sections.viewAllOccupations}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/categories')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 dark:text-indigo-300 whitespace-nowrap"
            >
              <span>{t.sections.viewAllCategories}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {bootstrap?.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate(`/find?category=${encodeURIComponent(cat.slug)}`)}
              className="group flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div className="flex w-full items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition-colors dark:bg-indigo-950 dark:text-indigo-300 dark:group-hover:bg-indigo-600">
                  <CategoryIcon name={cat.icon} className="h-5 w-5" />
                </span>
                <span className="font-mono-num text-xs font-medium text-slate-400">
                  {cat.code}
                </span>
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-slate-950 dark:text-white">
                {lang === 'hi' ? cat.nameHi : cat.nameEn}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {lang === 'hi' ? cat.descriptionHi : cat.descriptionEn}
              </p>
              <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {cat.occupationCount || 0}{' '}
                {lang === 'hi' ? 'व्यवसाय' : 'occupations'} ·{' '}
                {cat.professionalCount || 0}{' '}
                {lang === 'hi' ? 'प्रोफेशनल्स' : 'pros'}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Editorial Spotlights */}
      <section className="border-y border-slate-200/80 bg-white py-14 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
            {t.sections.spotlightsTitle}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-400">
            {t.sections.spotlightsSub}
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SPOTLIGHTS.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => navigate(`/find?category=${item.slug}`)}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 text-left transition-transform duration-200 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                  <img
                    src={item.image}
                    alt={lang === 'hi' ? item.titleHi : item.titleEn}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                    {lang === 'hi' ? item.titleHi : item.titleEn}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {lang === 'hi' ? item.descHi : item.descEn}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured & Top-Rated Professionals */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
              {t.sections.featuredPros}
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              {t.sections.featuredProsSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/find')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 dark:text-indigo-300 whitespace-nowrap"
          >
            <span>{t.sections.browseAllPros}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featuredPros.map((pro) => (
            <ProfessionalCard key={pro.id} pro={pro} />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-slate-200/80 bg-white py-14 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
            {t.sections.howItWorks}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <h3 className="font-display text-lg font-bold text-blue-700 dark:text-indigo-300">
                {t.sections.step1Title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {t.sections.step1Desc}
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-blue-700 dark:text-indigo-300">
                {t.sections.step2Title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {t.sections.step2Desc}
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-blue-700 dark:text-indigo-300">
                {t.sections.step3Title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {t.sections.step3Desc}
              </p>
            </div>
          </div>

          {/* Admin-Managed Promotional Banner */}
          {primaryBanner && (
            <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-7 text-white sm:flex-row sm:items-center sm:p-9">
              <div className="max-w-2xl">
                <h3 className="font-display text-xl font-bold sm:text-2xl">
                  {lang === 'hi' ? primaryBanner.titleHi : primaryBanner.titleEn}
                </h3>
                <p className="mt-2 text-sm text-blue-100 sm:text-base">
                  {lang === 'hi' ? primaryBanner.subtitleHi : primaryBanner.subtitleEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(primaryBanner.targetUrl || '/register-professional')}
                className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
              >
                {lang === 'hi' ? 'अभी जुड़ें' : 'Get Started'}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
