import React from 'react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../i18n/translations';

export const Footer: React.FC = () => {
  const { lang, navigate } = useApp();
  const t = getCopy(lang);

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white"
            >
              OURHELPS<span className="text-blue-600 dark:text-indigo-400">.COM</span>
            </button>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {t.tagline}
            </p>
            <p className="mt-1 text-xs font-medium text-indigo-700 dark:text-indigo-300">
              {t.hindiSubTagline}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.footer.platform}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <button type="button" onClick={() => navigate('/')} className="hover:text-blue-600 dark:hover:text-indigo-300">
                  {t.nav.home}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/find')} className="hover:text-blue-600 dark:hover:text-indigo-300">
                  {t.nav.find}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/occupations')} className="hover:text-blue-600 dark:hover:text-indigo-300">
                  {t.nav.occupations}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/categories')} className="hover:text-blue-600 dark:hover:text-indigo-300">
                  {t.footer.categories}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.nav.forPros}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <button type="button" onClick={() => navigate('/register-professional')} className="hover:text-blue-600 dark:hover:text-indigo-300">
                  {lang === 'hi' ? 'प्रोफेशनल पंजीकरण' : 'Register as a Professional'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/professional-dashboard')} className="hover:text-blue-600 dark:hover:text-indigo-300">
                  {t.nav.proDash}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/customer-dashboard')} className="hover:text-blue-600 dark:hover:text-indigo-300">
                  {t.nav.customerDash}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/login')} className="hover:text-blue-600 dark:hover:text-indigo-300">
                  {t.nav.login}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.footer.company}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <button type="button" onClick={() => navigate('/about')} className="hover:text-blue-600 dark:hover:text-indigo-300">
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/contact')} className="hover:text-blue-600 dark:hover:text-indigo-300">
                  {t.nav.contact}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/faq')} className="hover:text-blue-600 dark:hover:text-indigo-300">
                  {t.footer.faq}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/help')} className="hover:text-blue-600 dark:hover:text-indigo-300">
                  {t.footer.support}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/privacy')} className="hover:text-blue-600 dark:hover:text-indigo-300">
                  {t.footer.privacy}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/terms')} className="hover:text-blue-600 dark:hover:text-indigo-300">
                  {t.footer.terms}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>© {new Date().getFullYear()} OURHELPS.COM · {t.footer.rights}</p>
          <p>{lang === 'hi' ? 'भारत की सर्व-सेवा प्रोफेशनल खोज निर्देशिका' : 'India’s All-In-One Professional & Service Discovery Platform'}</p>
        </div>
      </div>
    </footer>
  );
};
