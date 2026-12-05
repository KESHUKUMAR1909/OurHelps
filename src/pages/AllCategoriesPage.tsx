import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CategoryIcon } from '../components/CategoryIcon';

export const AllCategoriesPage: React.FC = () => {
  const { lang, bootstrap, navigate } = useApp();

  const occupationsByCategory = new Map<number, NonNullable<typeof bootstrap>['occupations']>();
  for (const occ of bootstrap?.occupations || []) {
    const arr = occupationsByCategory.get(occ.categoryId) || [];
    arr.push(occ);
    occupationsByCategory.set(occ.categoryId, arr);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
          {lang === 'hi'
            ? 'सभी सेवा श्रेणियाँ एवं व्यवसाय'
            : 'All Service Categories & Professions'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-400">
          {lang === 'hi'
            ? 'प्रत्येक श्रेणी के अंतर्गत सभी उपलब्ध व्यवसायों को देखें और तुरंत विशेषज्ञ खोजें।'
            : 'Explore every profession grouped across our 13 core service sectors.'}
        </p>
      </div>

      <div className="mt-10 space-y-10">
        {bootstrap?.categories.map((cat) => {
          const items = occupationsByCategory.get(cat.id) || [];
          return (
            <section
              key={cat.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center dark:border-slate-800">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-orange-50 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                    <CategoryIcon
                      slug={cat.slug}
                      name={cat.icon}
                      alt={lang === 'hi' ? cat.nameHi : cat.nameEn}
                      className="h-full w-full"
                    />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                      {cat.code}. {lang === 'hi' ? cat.nameHi : cat.nameEn}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'hi' ? cat.descriptionHi : cat.descriptionEn}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/find?category=${encodeURIComponent(cat.slug)}`)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-700 hover:underline dark:text-orange-400 whitespace-nowrap shrink-0"
                >
                  <span>
                    {lang === 'hi' ? 'प्रोफेशनल्स देखें' : 'Find in Category'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {items.map((occ) => (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() => navigate(`/find?occupation=${encodeURIComponent(occ.slug)}`)}
                    className="flex items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <span className="font-medium">
                      {lang === 'hi' ? occ.nameHi : occ.nameEn}
                    </span>
                    <span className="text-xs text-slate-400">
                      {lang === 'hi' ? occ.nameEn : occ.nameHi}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
