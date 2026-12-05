import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Filter,
  LayoutGrid,
  List,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../i18n/translations';
import { SearchBar } from '../components/SearchBar';
import { ProfessionalCard } from '../components/ProfessionalCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { ProfessionalSummary } from '../types';

export const FindProfessionalsPage: React.FC = () => {
  const { lang, currentPath, bootstrap, navigate, selectedCity } = useApp();
  const t = getCopy(lang);

  const urlParams = new URLSearchParams(currentPath.split('?')[1] || '');
  const [q, setQ] = useState(urlParams.get('q') || '');
  const [category, setCategory] = useState(urlParams.get('category') || '');
  const [occupation, setOccupation] = useState(urlParams.get('occupation') || '');
  const [city, setCity] = useState(urlParams.get('city') || selectedCity || '');
  const [pinCode, setPinCode] = useState(urlParams.get('pinCode') || '');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [minExperience, setMinExperience] = useState(0);
  const [sort, setSort] = useState('rating');

  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [results, setResults] = useState<ProfessionalSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(currentPath.split('?')[1] || '');
    setQ(params.get('q') || '');
    setCategory(params.get('category') || '');
    setOccupation(params.get('occupation') || '');
    setCity(params.get('city') || '');
    setPinCode(params.get('pinCode') || '');
  }, [currentPath]);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (category) params.set('category', category);
      if (occupation) params.set('occupation', occupation);
      if (city.trim()) params.set('city', city.trim());
      if (pinCode.trim()) params.set('pinCode', pinCode.trim());
      if (verifiedOnly) params.set('verifiedOnly', 'true');
      if (featuredOnly) params.set('featuredOnly', 'true');
      if (minRating > 0) params.set('minRating', String(minRating));
      if (minExperience > 0) params.set('minExperience', String(minExperience));
      if (sort) params.set('sort', sort);

      const res = await fetch(`/api/professionals?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as ProfessionalSummary[];
        setResults(data);
      }
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [
    q,
    category,
    occupation,
    city,
    pinCode,
    verifiedOnly,
    featuredOnly,
    minRating,
    minExperience,
    sort,
  ]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const handleBarSearch = (next: { q: string; category: string; city: string }) => {
    const params = new URLSearchParams();
    if (next.q.trim()) params.set('q', next.q.trim());
    if (next.category) params.set('category', next.category);
    if (next.city.trim()) params.set('city', next.city.trim());
    navigate(`/find${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const resetFilters = () => {
    setQ('');
    setCategory('');
    setOccupation('');
    setCity('');
    setPinCode('');
    setVerifiedOnly(false);
    setFeaturedOnly(false);
    setMinRating(0);
    setMinExperience(0);
    setSort('rating');
    navigate('/find');
  };

  const filteredOccupations = useMemo(() => {
    const occs = bootstrap?.occupations || [];
    if (!category) return occs;
    const cat = bootstrap?.categories.find((c) => c.slug === category);
    if (!cat) return occs;
    return occs.filter((o) => o.categoryId === cat.id);
  }, [bootstrap, category]);

  const activeFilterCount = [
    q,
    category,
    occupation,
    city,
    pinCode,
    verifiedOnly,
    featuredOnly,
    minRating > 0,
    minExperience > 0,
  ].filter(Boolean).length;

  const filterSidebarContent = (
    <div className="space-y-6">
      {/* Verification & Trust */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          {lang === 'hi' ? 'विश्वसनीयता' : 'Trust & Badges'}
        </h3>
        <div className="mt-3 space-y-2.5">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 py-2.5 text-xs font-semibold text-stone-800 hover:border-teal-400 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              <span>{t.searchPage.verifiedOnly}</span>
            </span>
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 accent-teal-600"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 py-2.5 text-xs font-semibold text-stone-800 hover:border-orange-400 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200">
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>{lang === 'hi' ? 'केवल प्रमुख (Featured)' : 'Featured Pros Only'}</span>
            </span>
            <input
              type="checkbox"
              checked={featuredOnly}
              onChange={(e) => setFeaturedOnly(e.target.checked)}
              className="h-4 w-4 accent-orange-600"
            />
          </label>
        </div>
      </div>

      {/* Category Filter */}
      <div className="border-t border-stone-100 pt-5 dark:border-stone-800">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            {lang === 'hi' ? 'सेवा श्रेणी' : 'Service Category'}
          </h3>
          {category && (
            <button
              type="button"
              onClick={() => {
                setCategory('');
                setOccupation('');
              }}
              className="text-[11px] font-bold text-orange-600 hover:underline"
            >
              {lang === 'hi' ? 'सभी' : 'All'}
            </button>
          )}
        </div>
        <div className="mt-2.5 max-h-56 space-y-1 overflow-y-auto pr-1">
          {(bootstrap?.categories || []).map((cat) => {
            const active = category === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(active ? '' : cat.slug);
                  setOccupation('');
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-orange-600 text-white'
                    : 'text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <CategoryIcon
                    slug={cat.slug}
                    name={cat.icon}
                    alt={lang === 'hi' ? cat.nameHi : cat.nameEn}
                    className="h-6 w-6 shrink-0 rounded-md"
                  />
                  <span className="truncate">{lang === 'hi' ? cat.nameHi : cat.nameEn}</span>
                </span>
                <span
                  className={`text-[11px] tabular-nums ${
                    active ? 'text-orange-100' : 'text-stone-400'
                  }`}
                >
                  {cat.professionalCount || 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Occupation Filter */}
      <div className="border-t border-stone-100 pt-5 dark:border-stone-800">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          {lang === 'hi' ? 'व्यवसाय चुनें' : 'Specific Occupation'}
        </h3>
        <select
          value={occupation}
          onChange={(e) => setOccupation(e.target.value)}
          className="mt-2.5 h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-xs font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
        >
          <option value="">{lang === 'hi' ? 'सभी व्यवसाय' : 'All Occupations'}</option>
          {filteredOccupations.map((occ) => (
            <option key={occ.id} value={occ.slug}>
              {lang === 'hi' ? `${occ.nameHi} (${occ.nameEn})` : `${occ.nameEn} (${occ.nameHi})`}
            </option>
          ))}
        </select>
      </div>

      {/* City & PIN Code */}
      <div className="border-t border-stone-100 pt-5 dark:border-stone-800 space-y-3">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          {lang === 'hi' ? 'स्थान और पिन कोड' : 'Location & PIN Code'}
        </h3>

        <div className="flex flex-wrap gap-1.5">
          {(bootstrap?.cities || []).slice(0, 8).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCity(city === c ? '' : c)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                city.toLowerCase() === c.toLowerCase()
                  ? 'bg-stone-900 text-white dark:bg-orange-600'
                  : 'border border-stone-200 bg-[#FAF8F5] text-stone-700 hover:border-orange-400 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={pinCode}
          onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          placeholder={lang === 'hi' ? '6 अंकों का पिन कोड (जैसे 110024)' : '6-digit PIN Code (e.g. 110024)'}
          maxLength={6}
          className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-xs font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
        />
      </div>

      {/* Minimum Star Rating */}
      <div className="border-t border-stone-100 pt-5 dark:border-stone-800">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          {t.searchPage.minRating}
        </h3>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          {[
            { val: 0, label: lang === 'hi' ? 'सभी' : 'Any' },
            { val: 4, label: '4.0+ ★' },
            { val: 4.5, label: '4.5+ ★' },
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => setMinRating(opt.val)}
              className={`flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold transition-colors ${
                minRating === opt.val
                  ? 'bg-emerald-600 text-white'
                  : 'border border-stone-200 bg-[#FAF8F5] text-stone-700 hover:border-emerald-400 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300'
              }`}
            >
              {opt.val > 0 && <Star className="h-3 w-3 fill-current" />}
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Experience Filter */}
      <div className="border-t border-stone-100 pt-5 dark:border-stone-800">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          {lang === 'hi' ? 'न्यूनतम अनुभव' : 'Minimum Experience'}
        </h3>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          {[
            { val: 0, label: lang === 'hi' ? 'कोई भी' : 'Any Exp' },
            { val: 3, label: lang === 'hi' ? '3+ वर्ष' : '3+ Years' },
            { val: 5, label: lang === 'hi' ? '5+ वर्ष' : '5+ Years' },
            { val: 10, label: lang === 'hi' ? '10+ वर्ष' : '10+ Years' },
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => setMinExperience(opt.val)}
              className={`rounded-xl py-2 text-xs font-bold transition-colors ${
                minExperience === opt.val
                  ? 'bg-stone-900 text-white dark:bg-orange-600'
                  : 'border border-stone-200 bg-[#FAF8F5] text-stone-700 hover:border-orange-400 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-stone-200 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{t.searchPage.clearFilters}</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Search */}
      <div className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-7 dark:border-stone-800 dark:bg-[#131720]">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-950 dark:text-white">
              {t.searchPage.title}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-stone-600 dark:text-stone-400">
              {t.searchPage.subtitle}
            </p>
          </div>
          {city && (
            <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
              <MapPin className="h-3.5 w-3.5" />
              {city}
            </span>
          )}
        </div>

        <div className="mt-5">
          <SearchBar
            initialQuery={q}
            initialCategory={category}
            initialCity={city}
            onSearch={handleBarSearch}
          />
        </div>
      </div>

      {/* Main Split: Sticky Sidebar + Results */}
      <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]">
            <div className="mb-4 flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800">
              <div className="flex items-center gap-2 font-display text-sm font-extrabold text-stone-950 dark:text-white">
                <SlidersHorizontal className="h-4 w-4 text-orange-600" />
                <span>{lang === 'hi' ? 'फ़िल्टर' : 'Refine Results'}</span>
              </div>
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-bold text-orange-800 dark:bg-orange-950 dark:text-orange-300">
                  {activeFilterCount}
                </span>
              )}
            </div>
            {filterSidebarContent}
          </div>
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-9">
          {/* Top Controls & Active Chips */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#131720]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex lg:hidden items-center gap-1.5 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 py-2 text-xs font-bold text-stone-800 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
              >
                <Filter className="h-3.5 w-3.5 text-orange-600" />
                <span>{lang === 'hi' ? 'फ़िल्टर' : 'Filters'}</span>
                {activeFilterCount > 0 && (
                  <span className="rounded-full bg-orange-600 px-1.5 py-0.2 text-[10px] text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <span className="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200 tabular-nums">
                {results.length} {t.searchPage.resultsCount}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label={t.searchPage.sortBy}
                className="h-9 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-xs font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
              >
                <option value="rating">{t.searchPage.sortRating}</option>
                <option value="experience">{t.searchPage.sortExp}</option>
                <option value="newest">{t.searchPage.sortNewest}</option>
              </select>

              <div className="hidden sm:flex items-center rounded-xl border border-stone-200 bg-[#FAF8F5] p-0.5 dark:border-stone-700 dark:bg-stone-900">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`rounded-lg p-1.5 ${
                    viewMode === 'list'
                      ? 'bg-white text-orange-600 shadow-sm dark:bg-stone-800 dark:text-orange-400'
                      : 'text-stone-500'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`rounded-lg p-1.5 ${
                    viewMode === 'grid'
                      ? 'bg-white text-orange-600 shadow-sm dark:bg-stone-800 dark:text-orange-400'
                      : 'text-stone-500'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Filter Chips */}
          {activeFilterCount > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {q && (
                <button
                  type="button"
                  onClick={() => setQ('')}
                  className="inline-flex items-center gap-1 rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-xs font-semibold text-orange-800 dark:bg-orange-950/50 dark:border-orange-800 dark:text-orange-300"
                >
                  <span>Search: {q}</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {category && (
                <button
                  type="button"
                  onClick={() => {
                    setCategory('');
                    setOccupation('');
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-xs font-semibold text-orange-800 dark:bg-orange-950/50 dark:border-orange-800 dark:text-orange-300"
                >
                  <span>Category: {category}</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {occupation && (
                <button
                  type="button"
                  onClick={() => setOccupation('')}
                  className="inline-flex items-center gap-1 rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-xs font-semibold text-orange-800 dark:bg-orange-950/50 dark:border-orange-800 dark:text-orange-300"
                >
                  <span>Occupation: {occupation}</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {city && (
                <button
                  type="button"
                  onClick={() => setCity('')}
                  className="inline-flex items-center gap-1 rounded-full bg-stone-200/70 px-3 py-1 text-xs font-semibold text-stone-800 dark:bg-stone-800 dark:text-stone-200"
                >
                  <span>City: {city}</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {pinCode && (
                <button
                  type="button"
                  onClick={() => setPinCode('')}
                  className="inline-flex items-center gap-1 rounded-full bg-stone-200/70 px-3 py-1 text-xs font-semibold text-stone-800 dark:bg-stone-800 dark:text-stone-200"
                >
                  <span>PIN: {pinCode}</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {verifiedOnly && (
                <button
                  type="button"
                  onClick={() => setVerifiedOnly(false)}
                  className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800 dark:bg-teal-950/50 dark:border-teal-800 dark:text-teal-300"
                >
                  <span>{t.searchPage.verifiedOnly}</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {minRating > 0 && (
                <button
                  type="button"
                  onClick={() => setMinRating(0)}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300"
                >
                  <span>{minRating}+ ★</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {minExperience > 0 && (
                <button
                  type="button"
                  onClick={() => setMinExperience(0)}
                  className="inline-flex items-center gap-1 rounded-full bg-stone-200/70 px-3 py-1 text-xs font-semibold text-stone-800 dark:bg-stone-800 dark:text-stone-200"
                >
                  <span>{minExperience}+ yrs</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-bold text-orange-700 hover:underline dark:text-orange-400"
              >
                {t.searchPage.clearFilters}
              </button>
            </div>
          )}

          {/* Results List / Grid */}
          {loading ? (
            <div className="mt-5 space-y-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-44 animate-pulse rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]"
                />
              ))}
            </div>
          ) : results.length > 0 ? (
            <div
              className={`mt-5 ${
                viewMode === 'list'
                  ? 'space-y-4'
                  : 'grid grid-cols-1 gap-5 md:grid-cols-2'
              }`}
            >
              {results.map((pro) => (
                <ProfessionalCard key={pro.id} pro={pro} variant={viewMode} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-stone-800 dark:bg-[#131720]">
              <h2 className="font-display text-xl font-extrabold text-stone-900 dark:text-white">
                {t.searchPage.noResultsTitle}
              </h2>
              <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
                {t.searchPage.noResultsDesc}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                {bootstrap?.popularOccupations.slice(0, 8).map((occ) => (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() => navigate(`/find?q=${encodeURIComponent(occ.nameEn)}`)}
                    className="rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 py-2 text-xs font-bold text-stone-800 hover:border-orange-400 hover:text-orange-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
                  >
                    {lang === 'hi' ? occ.nameHi : occ.nameEn}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
              >
                {t.searchPage.clearFilters}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-stone-950/60"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-white p-5 shadow-2xl dark:bg-[#131720]">
            <div className="mb-4 flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800">
              <div className="flex items-center gap-2 font-display text-base font-extrabold text-stone-950 dark:text-white">
                <SlidersHorizontal className="h-4 w-4 text-orange-600" />
                <span>{lang === 'hi' ? 'फ़िल्टर विकल्प' : 'Filter Professionals'}</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterSidebarContent}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-6 w-full rounded-xl bg-orange-600 py-3 text-sm font-bold text-white"
            >
              {lang === 'hi'
                ? `${results.length} परिणाम देखें`
                : `Show ${results.length} Results`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
