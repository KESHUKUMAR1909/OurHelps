import React, { useCallback, useEffect, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../i18n/translations';
import { SearchBar } from '../components/SearchBar';
import { ProfessionalCard } from '../components/ProfessionalCard';
import { ProfessionalSummary } from '../types';

export const FindProfessionalsPage: React.FC = () => {
  const { lang, currentPath, bootstrap, navigate } = useApp();
  const t = getCopy(lang);

  const urlParams = new URLSearchParams(currentPath.split('?')[1] || '');
  const [q, setQ] = useState(urlParams.get('q') || '');
  const [category, setCategory] = useState(urlParams.get('category') || '');
  const [occupation, setOccupation] = useState(urlParams.get('occupation') || '');
  const [city, setCity] = useState(urlParams.get('city') || '');
  const [pinCode, setPinCode] = useState(urlParams.get('pinCode') || '');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState('rating');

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
      if (minRating > 0) params.set('minRating', String(minRating));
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
  }, [q, category, occupation, city, pinCode, verifiedOnly, minRating, sort]);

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
    setMinRating(0);
    setSort('rating');
    navigate('/find');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
          {t.searchPage.title}
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
          {t.searchPage.subtitle}
        </p>
      </div>

      <div className="mt-6">
        <SearchBar
          initialQuery={q}
          initialCategory={category}
          initialCity={city}
          onSearch={handleBarSearch}
        />
      </div>

      {/* Filter Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <SlidersHorizontal className="h-4 w-4 text-blue-600 dark:text-indigo-400" />
            <span>{lang === 'hi' ? 'फ़िल्टर:' : 'Filters:'}</span>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span>{t.searchPage.verifiedOnly}</span>
          </label>

          <input
            type="text"
            value={pinCode}
            onChange={(e) => setPinCode(e.target.value)}
            placeholder={lang === 'hi' ? 'पिन कोड (6 अंक)' : 'PIN Code'}
            maxLength={6}
            className="h-9 w-28 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          />

          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            aria-label={t.searchPage.minRating}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value={0}>{t.searchPage.allRatings}</option>
            <option value={4}>4.0+ ★</option>
            <option value={4.5}>4.5+ ★</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label={t.searchPage.sortBy}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="rating">{t.searchPage.sortRating}</option>
            <option value="experience">{t.searchPage.sortExp}</option>
            <option value="newest">{t.searchPage.sortNewest}</option>
          </select>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            {results.length} {t.searchPage.resultsCount}
          </span>
          {(q || category || occupation || city || pinCode || verifiedOnly || minRating > 0) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-blue-700 hover:underline dark:text-indigo-300"
            >
              {t.searchPage.clearFilters}
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-60 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : results.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {results.map((pro) => (
            <ProfessionalCard key={pro.id} pro={pro} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {t.searchPage.noResultsTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {t.searchPage.noResultsDesc}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {bootstrap?.popularOccupations.slice(0, 8).map((occ) => (
              <button
                key={occ.id}
                type="button"
                onClick={() => navigate(`/find?q=${encodeURIComponent(occ.nameEn)}`)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {lang === 'hi' ? occ.nameHi : occ.nameEn}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            {t.searchPage.clearFilters}
          </button>
        </div>
      )}
    </div>
  );
};
