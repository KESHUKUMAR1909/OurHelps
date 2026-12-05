import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../context/AppContext';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const AllOccupationsPage: React.FC = () => {
  const { lang, bootstrap, navigate } = useApp();
  const [filterText, setFilterText] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [selectedLetter, setSelectedLetter] = useState('');

  const catMap = useMemo(() => {
    const m = new Map<number, { en: string; hi: string; slug: string }>();
    for (const c of bootstrap?.categories || []) {
      m.set(c.id, { en: c.nameEn, hi: c.nameHi, slug: c.slug });
    }
    return m;
  }, [bootstrap]);

  const filtered = useMemo(() => {
    const list = bootstrap?.occupations || [];
    const term = filterText.trim().toLowerCase();
    return list.filter((occ) => {
      if (selectedCat && catMap.get(occ.categoryId)?.slug !== selectedCat) {
        return false;
      }
      if (selectedLetter && !occ.nameEn.toUpperCase().startsWith(selectedLetter)) {
        return false;
      }
      if (term) {
        return (
          occ.nameEn.toLowerCase().includes(term) ||
          occ.nameHi.toLowerCase().includes(term) ||
          occ.keywords.toLowerCase().includes(term)
        );
      }
      return true;
    });
  }, [bootstrap, filterText, selectedCat, selectedLetter, catMap]);

  const groupedByLetter = useMemo(() => {
    const groups = new Map<string, typeof filtered>();
    for (const occ of filtered) {
      const letter = occ.nameEn[0]?.toUpperCase() || '#';
      const arr = groups.get(letter) || [];
      arr.push(occ);
      groups.set(letter, arr);
    }
    return Array.from(groups.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
            {lang === 'hi'
              ? 'A–Z संपूर्ण व्यवसाय निर्देशिका'
              : 'All Occupations Directory (A–Z)'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
            {lang === 'hi'
              ? 'अंग्रेजी और हिंदी दोनों में किसी भी व्यवसाय को खोजें और संबंधित प्रोफेशनल्स देखें।'
              : 'Search any occupation in English or Hindi and connect instantly with local experts.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/categories')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap shrink-0"
        >
          {lang === 'hi' ? 'श्रेणी के अनुसार देखें' : 'Browse by Category'}
        </button>
      </div>

      {/* Filter Bar */}
      <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder={
              lang === 'hi'
                ? 'व्यवसाय का नाम लिखें (जैसे बिजली मिस्त्री, Plumber)...'
                : 'Filter occupations in English or Hindi...'
            }
            className="h-11 w-full rounded-xl bg-slate-50 pl-10 pr-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            className="h-11 w-full rounded-xl bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">{lang === 'hi' ? 'सभी श्रेणियाँ' : 'All 12 Categories'}</option>
            {bootstrap?.categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.code}. {lang === 'hi' ? c.nameHi : c.nameEn}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2 flex items-center justify-end">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
            {filtered.length} {lang === 'hi' ? 'व्यवसाय' : 'listed'}
          </span>
        </div>
      </div>

      {/* A-Z Jump Strip */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedLetter('')}
          className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            selectedLetter === ''
              ? 'bg-blue-600 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800'
          }`}
        >
          All
        </button>
        {ALPHABET.map((letter) => (
          <button
            key={letter}
            type="button"
            onClick={() => setSelectedLetter(selectedLetter === letter ? '' : letter)}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedLetter === letter
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800'
            }`}
          >
            {letter}
          </button>
        ))}
      </div>

      {/* Grouped Directory */}
      <div className="mt-8 space-y-10">
        {groupedByLetter.map(([letter, items]) => (
          <div key={letter}>
            <div className="flex items-center gap-3 border-b border-slate-200 pb-2 dark:border-slate-800">
              <span className="font-display text-xl font-extrabold text-blue-700 dark:text-indigo-300">
                {letter}
              </span>
              <span className="text-xs text-slate-400 tabular-nums">({items.length})</span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {items.map((occ) => {
                const cat = catMap.get(occ.categoryId);
                return (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() =>
                      navigate(`/find?occupation=${encodeURIComponent(occ.slug)}`)
                    }
                    className="flex flex-col items-start rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                  >
                    <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      {lang === 'hi' ? occ.nameHi : occ.nameEn}
                    </span>
                    <span className="mt-0.5 text-xs font-medium text-indigo-700 dark:text-indigo-300">
                      {lang === 'hi' ? occ.nameEn : occ.nameHi}
                    </span>
                    <span className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'hi' ? cat?.hi : cat?.en}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
