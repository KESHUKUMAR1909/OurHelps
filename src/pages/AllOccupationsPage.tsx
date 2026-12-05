import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../context/AppContext';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const LETTER_HOVER_STYLES = [
  'hover:bg-red-600 hover:border-red-600 hover:text-white dark:hover:bg-red-600 dark:hover:border-red-500 dark:hover:text-white',
  'hover:bg-orange-600 hover:border-orange-600 hover:text-white dark:hover:bg-orange-600 dark:hover:border-orange-500 dark:hover:text-white',
  'hover:bg-amber-600 hover:border-amber-600 hover:text-white dark:hover:bg-amber-600 dark:hover:border-amber-500 dark:hover:text-white',
  'hover:bg-yellow-600 hover:border-yellow-600 hover:text-white dark:hover:bg-yellow-600 dark:hover:border-yellow-500 dark:hover:text-white',
  'hover:bg-lime-600 hover:border-lime-600 hover:text-white dark:hover:bg-lime-600 dark:hover:border-lime-500 dark:hover:text-white',
  'hover:bg-green-600 hover:border-green-600 hover:text-white dark:hover:bg-green-600 dark:hover:border-green-500 dark:hover:text-white',
  'hover:bg-emerald-600 hover:border-emerald-600 hover:text-white dark:hover:bg-emerald-600 dark:hover:border-emerald-500 dark:hover:text-white',
  'hover:bg-teal-600 hover:border-teal-600 hover:text-white dark:hover:bg-teal-600 dark:hover:border-teal-500 dark:hover:text-white',
  'hover:bg-cyan-600 hover:border-cyan-600 hover:text-white dark:hover:bg-cyan-600 dark:hover:border-cyan-500 dark:hover:text-white',
  'hover:bg-sky-600 hover:border-sky-600 hover:text-white dark:hover:bg-sky-600 dark:hover:border-sky-500 dark:hover:text-white',
  'hover:bg-blue-600 hover:border-blue-600 hover:text-white dark:hover:bg-blue-600 dark:hover:border-blue-500 dark:hover:text-white',
  'hover:bg-indigo-600 hover:border-indigo-600 hover:text-white dark:hover:bg-indigo-600 dark:hover:border-indigo-500 dark:hover:text-white',
  'hover:bg-violet-600 hover:border-violet-600 hover:text-white dark:hover:bg-violet-600 dark:hover:border-violet-500 dark:hover:text-white',
  'hover:bg-purple-600 hover:border-purple-600 hover:text-white dark:hover:bg-purple-600 dark:hover:border-purple-500 dark:hover:text-white',
  'hover:bg-fuchsia-600 hover:border-fuchsia-600 hover:text-white dark:hover:bg-fuchsia-600 dark:hover:border-fuchsia-500 dark:hover:text-white',
  'hover:bg-pink-600 hover:border-pink-600 hover:text-white dark:hover:bg-pink-600 dark:hover:border-pink-500 dark:hover:text-white',
  'hover:bg-rose-600 hover:border-rose-600 hover:text-white dark:hover:bg-rose-600 dark:hover:border-rose-500 dark:hover:text-white',
  'hover:bg-red-700 hover:border-red-700 hover:text-white dark:hover:bg-red-700 dark:hover:border-red-600 dark:hover:text-white',
  'hover:bg-orange-700 hover:border-orange-700 hover:text-white dark:hover:bg-orange-700 dark:hover:border-orange-600 dark:hover:text-white',
  'hover:bg-emerald-700 hover:border-emerald-700 hover:text-white dark:hover:bg-emerald-700 dark:hover:border-emerald-600 dark:hover:text-white',
  'hover:bg-teal-700 hover:border-teal-700 hover:text-white dark:hover:bg-teal-700 dark:hover:border-teal-600 dark:hover:text-white',
  'hover:bg-cyan-700 hover:border-cyan-700 hover:text-white dark:hover:bg-cyan-700 dark:hover:border-cyan-600 dark:hover:text-white',
  'hover:bg-blue-700 hover:border-blue-700 hover:text-white dark:hover:bg-blue-700 dark:hover:border-blue-600 dark:hover:text-white',
  'hover:bg-violet-700 hover:border-violet-700 hover:text-white dark:hover:bg-violet-700 dark:hover:border-violet-600 dark:hover:text-white',
  'hover:bg-fuchsia-700 hover:border-fuchsia-700 hover:text-white dark:hover:bg-fuchsia-700 dark:hover:border-fuchsia-600 dark:hover:text-white',
  'hover:bg-rose-700 hover:border-rose-700 hover:text-white dark:hover:bg-rose-700 dark:hover:border-rose-600 dark:hover:text-white',
];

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
            <option value="">{lang === 'hi' ? 'सभी श्रेणियाँ' : 'All 13 Categories'}</option>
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
      <div className="mt-4 flex min-h-[60px] flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedLetter('')}
          className={`inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-xs font-semibold transition-all duration-200 hover:h-14 hover:px-6 hover:text-2xl hover:font-extrabold hover:shadow-lg ${
            selectedLetter === ''
              ? 'bg-orange-600 text-white'
              : 'bg-white text-stone-600 border border-stone-200 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-700 dark:bg-stone-900 dark:text-stone-300 dark:border-stone-800 dark:hover:border-orange-500 dark:hover:text-orange-300'
          }`}
        >
          All
        </button>
        {ALPHABET.map((letter, idx) => (
          <button
            key={letter}
            type="button"
            onClick={() => setSelectedLetter(selectedLetter === letter ? '' : letter)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-xs font-semibold transition-all duration-200 hover:h-14 hover:w-14 hover:text-2xl hover:font-extrabold hover:shadow-lg ${
              LETTER_HOVER_STYLES[idx % LETTER_HOVER_STYLES.length]
            } ${
              selectedLetter === letter
                ? 'bg-orange-600 text-white border border-orange-600'
                : 'bg-white text-stone-600 border border-stone-200 dark:bg-stone-900 dark:text-stone-300 dark:border-stone-800'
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
              <span className="font-display text-xl font-extrabold text-orange-700 dark:text-orange-400">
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
                    className="flex flex-col items-start rounded-xl border border-stone-200 bg-white p-3.5 text-left transition-colors hover:border-orange-400 dark:border-stone-800 dark:bg-[#131720] dark:hover:border-orange-700"
                  >
                    <span className="font-display text-sm font-bold text-stone-900 dark:text-white">
                      {lang === 'hi' ? occ.nameHi : occ.nameEn}
                    </span>
                    <span className="mt-0.5 text-xs font-medium text-orange-700 dark:text-orange-400">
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
