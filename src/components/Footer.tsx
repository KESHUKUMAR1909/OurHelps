import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../i18n/translations';
import { OurHelpsLogo3D } from './OurHelpsLogo3D';

export const Footer: React.FC = () => {
  const { lang, navigate } = useApp();
  const t = getCopy(lang);

  return (
    <footer className="border-t border-stone-200 bg-white dark:border-stone-800 dark:bg-[#0D1017]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <button
              type="button"
              onClick={() => navigate('/')}
              aria-label="OURHELPS – Every Service, One Place."
              className="inline-flex items-center rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
            >
              <OurHelpsLogo3D size="md" />
            </button>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              {t.tagline}
            </p>
            <p className="mt-1 text-xs font-semibold text-orange-700 dark:text-orange-400">
              {t.hindiSubTagline}
            </p>
            <div className="mt-4 space-y-2 text-xs text-stone-600 dark:text-stone-400">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600 dark:text-orange-400" />
                <span>A - 849, Rajeev Colony, Mohan Nagar, Ghaziabad, 201007, Uttar Pradesh</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-orange-600 dark:text-orange-400" />
                <a
                  href="mailto:bhimkumarbohara@gmail.com"
                  className="hover:text-orange-600 hover:underline dark:hover:text-orange-400"
                >
                  bhimkumarbohara@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-orange-600 dark:text-orange-400" />
                <a
                  href="tel:+918588040728"
                  className="tabular-nums hover:text-orange-600 hover:underline dark:hover:text-orange-400"
                >
                  +91 8588040728
                </a>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-stone-900 dark:text-white">
              {t.footer.platform}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-stone-600 dark:text-stone-400">
              <li>
                <button type="button" onClick={() => navigate('/')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {t.nav.home}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/find')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {t.nav.find}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/occupations')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {t.nav.occupations}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/categories')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {t.footer.categories}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-stone-900 dark:text-white">
              {t.nav.forPros}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-stone-600 dark:text-stone-400">
              <li>
                <button type="button" onClick={() => navigate('/register-professional')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {lang === 'hi' ? 'प्रोफेशनल पंजीकरण' : 'Register as a Professional'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/advertise')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {lang === 'hi' ? 'व्यापार का विज्ञापन दें' : 'Get Your Business Advertised'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/professional-dashboard')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {t.nav.proDash}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/customer-dashboard')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {t.nav.customerDash}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/login')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {t.nav.login}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-stone-900 dark:text-white">
              {t.footer.company}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-stone-600 dark:text-stone-400">
              <li>
                <button type="button" onClick={() => navigate('/about')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/contact')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {t.nav.contact}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/faq')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {t.footer.faq}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/help')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {t.footer.support}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/privacy')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {t.footer.privacy}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/terms')} className="hover:text-orange-600 dark:hover:text-orange-400">
                  {t.footer.terms}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-stone-100 pt-6 text-xs text-stone-500 sm:flex-row dark:border-stone-800 dark:text-stone-400">
          <p>© {new Date().getFullYear()} OURHELPS.COM · {t.footer.rights}</p>
          <p>{lang === 'hi' ? 'भारत की सर्व-सेवा प्रोफेशनल खोज निर्देशिका' : 'India’s All-In-One Professional & Service Discovery Platform'}</p>
        </div>
      </div>
    </footer>
  );
};
