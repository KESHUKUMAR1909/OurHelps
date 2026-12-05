import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../i18n/translations';
import { ProfessionalSummary } from '../types';

interface ProfessionalCardProps {
  pro: ProfessionalSummary;
  variant?: 'grid' | 'list';
}

export const ProfessionalCard: React.FC<ProfessionalCardProps> = ({
  pro,
  variant = 'grid',
}) => {
  const { lang, navigate, favoriteIds, toggleFavorite } = useApp();
  const t = getCopy(lang);
  const [imgError, setImgError] = useState(false);

  const isSaved = favoriteIds.has(pro.id);
  const occupationTitle = lang === 'hi' ? pro.occupationNameHi : pro.occupationNameEn;
  const categoryTitle = lang === 'hi' ? pro.categoryNameHi : pro.categoryNameEn;

  const initials = pro.fullName
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const whatsappNumber = pro.whatsapp.replace(/\D/g, '');
  const telNumber = pro.mobile.replace(/\s+/g, '');
  const skillTags = pro.skills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  if (variant === 'list') {
    return (
      <article className="group flex flex-col justify-between gap-5 rounded-2xl border border-stone-200 bg-white p-5 transition-all hover:border-orange-300 hover:shadow-md dark:border-stone-800 dark:bg-[#131720] dark:hover:border-orange-700 md:flex-row md:items-center">
        <div className="flex flex-1 items-start gap-4 min-w-0">
          {pro.photoUrl && !imgError ? (
            <img
              src={pro.photoUrl}
              alt={pro.fullName}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-20 w-20 rounded-2xl object-cover shrink-0 border border-stone-200 dark:border-stone-700"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-stone-900 font-display text-xl font-bold text-white dark:bg-orange-600">
              {initials}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => navigate(`/professional/${pro.id}`)}
                className="font-display text-lg font-extrabold text-stone-900 hover:text-orange-600 dark:text-white dark:hover:text-orange-400 text-left"
              >
                {pro.fullName}
              </button>

              {pro.isVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                  <span>{t.card.verified}</span>
                </span>
              )}

              {pro.isFeatured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                  <Sparkles className="h-3 w-3" />
                  <span>{lang === 'hi' ? 'लोकप्रिय' : 'Featured'}</span>
                </span>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className="font-bold text-orange-700 dark:text-orange-400">
                {occupationTitle}
              </span>
              <span className="text-stone-400">•</span>
              <span className="text-stone-600 dark:text-stone-400">{categoryTitle}</span>
              <span className="text-stone-400">•</span>
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-1.5 py-0.5 font-bold text-white tabular-nums">
                {pro.ratingAvg > 0 ? pro.ratingAvg.toFixed(1) : 'New'}
                <Star className="h-3 w-3 fill-white" />
              </span>
              <span className="text-stone-500 dark:text-stone-400 tabular-nums">
                ({pro.reviewCount} {t.card.reviews})
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 dark:text-stone-400">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-stone-400" />
                {pro.locality ? `${pro.locality}, ` : ''}
                {pro.city} ({pro.pinCode})
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-stone-400" />
                {pro.workingHours}
              </span>
              <span className="font-semibold text-stone-800 dark:text-stone-200">
                {pro.experienceYears} {t.card.yearsExp}
              </span>
            </div>

            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
              {pro.serviceDescription}
            </p>

            {skillTags.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {skillTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-[#FAF8F5] border border-stone-200/80 px-2 py-0.5 text-[11px] font-medium text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Action Column */}
        <div className="flex shrink-0 flex-col justify-between gap-3 border-t border-stone-100 pt-4 md:w-52 md:border-l md:border-t-0 md:pl-5 md:pt-0 dark:border-stone-800">
          <div className="flex items-center justify-between md:flex-col md:items-end md:gap-1">
            <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
              {lang === 'hi' ? 'अनुमानित शुल्क' : 'Charges'}
            </span>
            <span className="text-sm font-extrabold text-stone-900 dark:text-white tabular-nums">
              {pro.expectedCharges}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <a
              href={`tel:${telNumber}`}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-3 py-2.5 text-xs font-bold text-white hover:bg-teal-800 transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{t.card.callNow}</span>
            </a>
            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>{t.card.whatsapp}</span>
            </a>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(`/professional/${pro.id}`)}
              className="flex-1 rounded-xl bg-orange-600 py-2.5 text-xs font-bold text-white hover:bg-orange-700 transition-colors"
            >
              {lang === 'hi' ? 'प्रोफ़ाइल / पूछताछ' : 'View & Enquire'}
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(pro.id)}
              aria-label={isSaved ? t.card.saved : t.card.save}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                isSaved
                  ? 'border-orange-300 bg-orange-50 text-orange-600 dark:border-orange-700 dark:bg-orange-950 dark:text-orange-300'
                  : 'border-stone-200 text-stone-500 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-400 dark:hover:bg-stone-800'
              }`}
            >
              <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </article>
    );
  }

  // Grid Card Variant
  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md dark:border-stone-800 dark:bg-[#131720] dark:hover:border-orange-700">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {pro.photoUrl && !imgError ? (
              <img
                src={pro.photoUrl}
                alt={pro.fullName}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-14 w-14 rounded-xl object-cover shrink-0 border border-stone-200 dark:border-stone-700"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-stone-900 font-display text-lg font-bold text-white dark:bg-orange-600">
                {initials}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => navigate(`/professional/${pro.id}`)}
                  className="truncate font-display text-base font-extrabold text-stone-900 hover:text-orange-600 dark:text-white dark:hover:text-orange-400 text-left"
                >
                  {pro.fullName}
                </button>
                {pro.isVerified && (
                  <span title={t.card.verified} className="shrink-0">
                    <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  </span>
                )}
              </div>

              <p className="mt-0.5 truncate text-xs font-bold text-orange-700 dark:text-orange-400">
                {occupationTitle}
              </p>

              <p className="mt-1 truncate text-xs text-stone-500 dark:text-stone-400">
                {pro.locality ? `${pro.locality}, ` : ''}
                {pro.city} · {categoryTitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleFavorite(pro.id)}
            aria-label={isSaved ? t.card.saved : t.card.save}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
              isSaved
                ? 'border-orange-300 bg-orange-50 text-orange-600 dark:border-orange-700 dark:bg-orange-950 dark:text-orange-300'
                : 'border-stone-200 text-stone-500 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-400 dark:hover:bg-stone-800'
            }`}
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <p className="mt-3.5 line-clamp-2 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
          {pro.serviceDescription}
        </p>

        {skillTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {skillTags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-[#FAF8F5] border border-stone-200/70 px-2 py-0.5 text-[11px] font-medium text-stone-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 text-xs text-stone-600 dark:border-stone-800 dark:text-stone-400">
          <div className="flex items-center gap-1.5 tabular-nums">
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
              {pro.ratingAvg > 0 ? pro.ratingAvg.toFixed(1) : 'New'}
              <Star className="h-2.5 w-2.5 fill-white" />
            </span>
            <span>({pro.reviewCount})</span>
            <span aria-hidden="true">·</span>
            <span>
              {pro.experienceYears} {t.card.yearsExp}
            </span>
          </div>
          <span className="font-bold text-stone-900 dark:text-stone-100 tabular-nums">
            {pro.expectedCharges}
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <a
          href={`tel:${telNumber}`}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 py-2 text-xs font-bold text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
        >
          <Phone className="h-3.5 w-3.5" />
          <span>{t.card.callNow}</span>
        </a>
        <a
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 whitespace-nowrap"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          <span>{t.card.whatsapp}</span>
        </a>
        <button
          type="button"
          onClick={() => navigate(`/professional/${pro.id}`)}
          className="flex items-center justify-center rounded-xl bg-orange-600 py-2 text-xs font-bold text-white hover:bg-orange-700 transition-colors whitespace-nowrap"
        >
          {t.card.viewProfile}
        </button>
      </div>
    </article>
  );
};
