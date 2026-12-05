import React, { useState } from 'react';
import { CheckCircle2, Heart, MessageCircle, Phone, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../i18n/translations';
import { ProfessionalSummary } from '../types';

interface ProfessionalCardProps {
  pro: ProfessionalSummary;
}

export const ProfessionalCard: React.FC<ProfessionalCardProps> = ({ pro }) => {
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

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-transform duration-200 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {pro.photoUrl && !imgError ? (
              <img
                src={pro.photoUrl}
                alt={pro.fullName}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-14 w-14 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 font-display text-lg font-bold text-white">
                {initials}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => navigate(`/professional/${pro.id}`)}
                  className="truncate font-display text-base font-bold text-slate-900 hover:text-blue-700 dark:text-white dark:hover:text-indigo-300 text-left"
                >
                  {pro.fullName}
                </button>
                {pro.isVerified && (
                  <span
                    title={t.card.verified}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-indigo-300 shrink-0"
                  >
                    <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-indigo-400" />
                  </span>
                )}
              </div>

              <p className="mt-0.5 truncate text-sm font-medium text-indigo-700 dark:text-indigo-300">
                {occupationTitle}
              </p>

              {/* Unboxed metadata with typographic separators */}
              <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                {categoryTitle} · {pro.locality ? `${pro.locality}, ` : ''}
                {pro.city}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleFavorite(pro.id)}
            aria-label={isSaved ? t.card.saved : t.card.save}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              isSaved
                ? 'border-indigo-200 bg-indigo-50 text-indigo-600 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                : 'border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <p className="mt-3.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {pro.serviceDescription}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
          <div className="flex items-center gap-1.5 tabular-nums">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-slate-900 dark:text-white">
              {pro.ratingAvg > 0 ? pro.ratingAvg.toFixed(1) : 'New'}
            </span>
            <span>({pro.reviewCount})</span>
            <span aria-hidden="true">·</span>
            <span>
              {pro.experienceYears} {t.card.yearsExp}
            </span>
          </div>
          <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {pro.expectedCharges}
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <a
          href={`tel:${telNumber}`}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <Phone className="h-3.5 w-3.5 text-blue-600 dark:text-indigo-400" />
          <span>{t.card.callNow}</span>
        </a>
        <a
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <MessageCircle className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>{t.card.whatsapp}</span>
        </a>
        <button
          type="button"
          onClick={() => navigate(`/professional/${pro.id}`)}
          className="flex items-center justify-center rounded-xl bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-indigo-600 dark:hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
        >
          {t.card.viewProfile}
        </button>
      </div>
    </article>
  );
};
