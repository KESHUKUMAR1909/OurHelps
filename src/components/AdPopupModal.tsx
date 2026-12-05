import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Megaphone,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AdMedia } from './AdMedia';

const POPUP_DISMISSED_KEY = 'ourhelps_ad_popup_dismissed';
const FIRST_OPEN_SHOWN_KEY = 'ourhelps_ad_first_open_shown';

function pickRandomIndex(length: number, excludeIndex?: number): number {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * length);
  if (excludeIndex !== undefined && next === excludeIndex) {
    next = (next + 1 + Math.floor(Math.random() * (length - 1))) % length;
  }
  return next;
}

export const AdPopupModal: React.FC = () => {
  const { lang, bootstrap, navigate, currentPath } = useApp();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const ads = useMemo(() => {
    const list = (bootstrap?.advertisements || []).filter((a) => a.isActive !== false);
    return [...list].sort(
      (a, b) => (a.priority ?? 10) - (b.priority ?? 10) || b.id - a.id
    );
  }, [bootstrap]);

  useEffect(() => {
    if (ads.length === 0) return;
    // Do not interrupt admin/login workflows with the promotional popup
    const cleanPath = currentPath.split('?')[0];
    if (cleanPath === '/admin' || cleanPath === '/login') return;

    try {
      if (sessionStorage.getItem(POPUP_DISMISSED_KEY) === '1') {
        return;
      }
    } catch {
      // ignore
    }

    const timer = setTimeout(() => {
      let alreadySeenFirst = false;
      try {
        alreadySeenFirst = sessionStorage.getItem(FIRST_OPEN_SHOWN_KEY) === '1';
      } catch {
        alreadySeenFirst = false;
      }

      if (!alreadySeenFirst) {
        // First open: always show highest-priority element (index 0 in 1..10 sorted array)
        setActiveIndex(0);
        try {
          sessionStorage.setItem(FIRST_OPEN_SHOWN_KEY, '1');
        } catch {
          // ignore
        }
      } else {
        // Subsequent opens: pick a random advertisement
        setActiveIndex(pickRandomIndex(ads.length));
      }
      setOpen(true);
    }, 850);

    return () => clearTimeout(timer);
  }, [ads.length, currentPath]);

  const activeAdIsVideo = Boolean(ads[activeIndex >= ads.length ? 0 : activeIndex]?.videoUrl);

  useEffect(() => {
    if (!open || ads.length <= 1 || paused || activeAdIsVideo) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => pickRandomIndex(ads.length, prev));
    }, 6000);
    return () => clearInterval(timer);
  }, [open, ads.length, paused, activeAdIsVideo]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleDismiss();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (ads.length === 0) return null;

  const safeIdx = activeIndex >= ads.length ? 0 : activeIndex;
  const currentAd = ads[safeIdx];

  const handleDismiss = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(POPUP_DISMISSED_KEY, '1');
    } catch {
      // ignore
    }
  };

  const handleAction = () => {
    const target = currentAd.targetUrl || '/find';
    handleDismiss();
    if (target.startsWith('http://') || target.startsWith('https://')) {
      window.open(target, '_blank', 'noopener,noreferrer');
    } else {
      navigate(target);
    }
  };

  return (
    <>
      {/* Floating quick re-open pill when closed */}
      {!open && (
        <button
          type="button"
          onClick={() => {
            let alreadySeenFirst = false;
            try {
              alreadySeenFirst = sessionStorage.getItem(FIRST_OPEN_SHOWN_KEY) === '1';
            } catch {
              alreadySeenFirst = false;
            }
            if (!alreadySeenFirst) {
              setActiveIndex(0);
              try {
                sessionStorage.setItem(FIRST_OPEN_SHOWN_KEY, '1');
              } catch {
                // ignore
              }
            } else {
              setActiveIndex((prev) => pickRandomIndex(ads.length, prev));
            }
            setOpen(true);
          }}
          className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/95 px-3.5 py-2 text-xs font-extrabold text-orange-700 shadow-lg backdrop-blur-sm hover:bg-orange-50 hover:scale-105 transition-all dark:border-orange-800/70 dark:bg-[#131720]/95 dark:text-orange-400"
        >
          <Megaphone className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
          <span>{lang === 'hi' ? `विशेष ऑफ़र (${ads.length})` : `Featured Ads (${ads.length})`}</span>
        </button>
      )}

      {/* Priority Advertisement Popup Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
          onClick={handleDismiss}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'hi' ? 'प्रचार विज्ञापन' : 'Featured Advertisement'}
            onClick={(e) => e.stopPropagation()}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-[#131720]"
          >
            {/* Top visual header / optional ad video or image */}
            {currentAd.videoUrl || currentAd.imageUrl ? (
              <AdMedia
                videoUrl={currentAd.videoUrl}
                imageUrl={currentAd.imageUrl}
                title={lang === 'hi' ? currentAd.titleHi : currentAd.titleEn}
                className="h-56 w-full"
              />
            ) : (
              <div className="relative overflow-hidden bg-gradient-to-r from-orange-600 via-amber-500 to-teal-700 px-6 py-6 text-white">
                <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/15 blur-xl" />
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-100">
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {lang === 'hi'
                      ? `प्राथमिकता #${currentAd.priority} · OURHELPS विशेष`
                      : `Priority #${currentAd.priority} · OURHELPS Featured`}
                  </span>
                </div>
              </div>
            )}

            {/* Close button */}
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close advertisement popup"
              className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-stone-950/60 text-white hover:bg-stone-950/85 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Body */}
            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-700 dark:bg-orange-950/60 dark:text-orange-300">
                  <Megaphone className="h-3 w-3" />
                  <span>
                    {lang === 'hi'
                      ? `विज्ञापन ${safeIdx + 1} / ${ads.length} · प्राथमिकता ${currentAd.priority}`
                      : `Sponsored #${currentAd.priority} (${safeIdx + 1} of ${ads.length})`}
                  </span>
                </span>
                <span className="text-[11px] font-medium uppercase tracking-wider text-stone-400">
                  {currentAd.placement.replace(/_/g, ' ')}
                </span>
              </div>

              <h3 className="mt-3 font-display text-xl font-extrabold leading-snug text-stone-950 sm:text-2xl dark:text-white">
                {lang === 'hi' ? currentAd.titleHi : currentAd.titleEn}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                {lang === 'hi' ? currentAd.subtitleHi : currentAd.subtitleEn}
              </p>

              {/* CTA & Array Navigation */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleAction}
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-orange-700 transition-colors"
                >
                  <span>{lang === 'hi' ? 'विस्तार से देखें' : 'Explore Now'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                {ads.length > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) => (prev - 1 + ads.length) % ads.length)
                      }
                      aria-label="Previous advertisement"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      {ads.map((ad, idx) => (
                        <button
                          key={ad.id}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`View ad ${idx + 1}`}
                          className={`h-2 rounded-full transition-all ${
                            idx === safeIdx
                              ? 'w-5 bg-orange-600'
                              : 'w-2 bg-stone-300 hover:bg-stone-400 dark:bg-stone-700'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveIndex((prev) => pickRandomIndex(ads.length, prev))}
                      aria-label="Next random advertisement"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
