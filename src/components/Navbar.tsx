import React, { useState } from 'react';
import {
  ChevronDown,
  Globe,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Moon,
  Phone,
  PlusCircle,
  ShieldCheck,
  Sun,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../i18n/translations';
import { OurHelpsLogo3D } from './OurHelpsLogo3D';

export const Navbar: React.FC = () => {
  const {
    lang,
    setLang,
    theme,
    toggleTheme,
    currentPath,
    navigate,
    authUser,
    dashboard,
    bootstrap,
    selectedCity,
    setSelectedCity,
    logout,
  } = useApp();
  const t = getCopy(lang);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const basePath = currentPath.split('?')[0];
  const isAdmin = authUser?.role === 'admin' || dashboard?.user.role === 'admin';
  const hasProProfile = Boolean(dashboard?.professionalProfile);

  const navItems = [
    { path: '/', label: t.nav.home },
    { path: '/find', label: t.nav.find },
    { path: '/occupations', label: t.nav.occupations },
    { path: '/categories', label: lang === 'hi' ? 'श्रेणियाँ' : 'Categories' },
    { path: '/jobs', label: lang === 'hi' ? 'नौकरियां' : 'Jobs' },
    { path: '/about', label: t.nav.about },
    { path: '/contact', label: t.nav.contact },
  ];

  const handleNav = (path: string) => {
    setMobileOpen(false);
    setMenuOpen(false);
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-white/95 backdrop-blur-md dark:border-stone-800 dark:bg-[#10141C]/95">
      {/* Top thin info strip on desktop */}
      <div className="hidden border-b border-stone-100 bg-[#FAF8F5] px-3 sm:px-5 py-1.5 text-xs text-stone-600 sm:block dark:border-stone-800/80 dark:bg-[#0B0E14] dark:text-stone-400">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="font-medium text-stone-700 dark:text-stone-300">
              {lang === 'hi' ? 'भारत की विश्वसनीय सेवा निर्देशिका' : 'India’s Trusted Local Service Directory'}
            </span>
            <span className="hidden md:inline text-stone-300 dark:text-stone-700">|</span>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
              <select
                value={selectedCity}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedCity(val);
                  if (basePath === '/find') {
                    const p = new URLSearchParams(currentPath.split('?')[1] || '');
                    if (val) p.set('city', val);
                    else p.delete('city');
                    navigate(`/find${p.toString() ? `?${p.toString()}` : ''}`);
                  }
                }}
                aria-label="Select City"
                className="bg-transparent font-semibold text-stone-800 focus:outline-none dark:text-stone-200 cursor-pointer"
              >
                <option value="">{lang === 'hi' ? 'संपूर्ण भारत (सभी शहर)' : 'All India'}</option>
                {(bootstrap?.cities || []).map((c) => (
                  <option key={c} value={c} className="dark:bg-stone-900">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="tel:+918588040728"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-1.5 text-sm font-extrabold text-white shadow-sm hover:bg-teal-800 hover:scale-[1.03] transition-all dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <Phone className="h-4 w-4 text-emerald-200" />
              <span>
                {lang === 'hi' ? 'अभी कॉल करें:' : 'Call us now:'}{' '}
                <span className="tabular-nums tracking-wide">8588040728</span>
              </span>
            </a>
            <button
              type="button"
              onClick={() => handleNav('/help')}
              className="hover:text-orange-600 dark:hover:text-orange-400"
            >
              {t.footer.support}
            </button>
            <button
              type="button"
              onClick={() => handleNav('/faq')}
              className="hover:text-orange-600 dark:hover:text-orange-400"
            >
              {t.footer.faq}
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNav('/admin')}
                className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline dark:text-teal-400"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{t.nav.adminDash}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="flex w-full items-center justify-between gap-4 px-3 py-3 sm:px-5">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          aria-label="OURHELPS – Every Service, One Place."
          className="flex items-center text-left whitespace-nowrap shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
        >
          <OurHelpsLogo3D size="md" />
        </button>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-3 xl:gap-5">
          {navItems.map((item) => {
            const active = basePath === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`text-sm font-semibold transition-colors whitespace-nowrap shrink-0 py-1.5 border-b-2 ${
                  active
                    ? 'border-orange-600 text-orange-700 dark:border-orange-400 dark:text-orange-400'
                    : 'border-transparent text-stone-600 hover:text-stone-950 dark:text-stone-300 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Get Business Advertised CTA */}
          <button
            type="button"
            onClick={() => handleNav('/advertise')}
            className={`hidden md:inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
              basePath === '/advertise'
                ? 'border-amber-500 bg-amber-500 text-white shadow-sm'
                : 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-700/70 dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-950'
            }`}
          >
            <Megaphone className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">
              {lang === 'hi' ? 'व्यापार विज्ञापन' : 'Advertise Business'}
            </span>
            <span className="xl:hidden">{lang === 'hi' ? 'विज्ञापन' : 'Advertise'}</span>
          </button>

          {/* Free Listing CTA */}
          <button
            type="button"
            onClick={() =>
              handleNav(hasProProfile ? '/professional-dashboard' : '/register-professional')
            }
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-bold text-orange-700 hover:bg-orange-100 transition-colors dark:border-orange-800/60 dark:bg-orange-950/50 dark:text-orange-300 dark:hover:bg-orange-950 whitespace-nowrap"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>
              {hasProProfile
                ? t.nav.proDash
                : lang === 'hi'
                  ? 'निःशुल्क लिस्टिंग'
                  : 'List Your Service'}
            </span>
          </button>

          {/* Language Toggle */}
          <div
            className="hidden sm:flex items-center rounded-xl border border-stone-200 bg-[#FAF8F5] p-0.5 dark:border-stone-800 dark:bg-stone-900"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                lang === 'en'
                  ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-orange-400'
                  : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                lang === 'hi'
                  ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-orange-400'
                  : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white'
              }`}
            >
              हिंदी
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-100 dark:border-stone-800 dark:text-stone-200 dark:hover:bg-stone-800 transition-colors shrink-0"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {/* Auth / Account Menu */}
          {authUser ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl bg-stone-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-stone-800 dark:bg-orange-600 dark:hover:bg-orange-700 transition-colors whitespace-nowrap shrink-0"
              >
                <User className="h-4 w-4" />
                <span className="max-w-[100px] truncate">{authUser.name}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-xl dark:border-stone-800 dark:bg-[#131720]">
                  <div className="border-b border-stone-100 px-3 py-2 dark:border-stone-800">
                    <p className="truncate text-xs font-bold text-stone-900 dark:text-white">
                      {authUser.name}
                    </p>
                    <p className="truncate text-[11px] text-stone-500 dark:text-stone-400">
                      {authUser.email} · <span className="uppercase">{authUser.role}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleNav('/customer-dashboard')}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800"
                  >
                    <User className="h-4 w-4 text-orange-600" />
                    <span>{t.nav.customerDash}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleNav(hasProProfile ? '/professional-dashboard' : '/register-professional')
                    }
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800"
                  >
                    <Wrench className="h-4 w-4 text-teal-600" />
                    <span>{hasProProfile ? t.nav.proDash : t.nav.forPros}</span>
                  </button>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleNav('/admin')}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-teal-700 hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-teal-950/40"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      <span>{t.nav.adminDash}</span>
                    </button>
                  )}

                  <div className="my-1 border-t border-stone-100 dark:border-stone-800" />
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{t.nav.signOut}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('/login')}
              className="rounded-xl bg-orange-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-orange-700 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.login}
            </button>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-stone-200 text-stone-700 dark:border-stone-800 dark:text-stone-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-white px-4 py-4 dark:border-stone-800 dark:bg-[#10141C]">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`rounded-xl px-3 py-2.5 text-left text-sm font-semibold ${
                  basePath === item.path
                    ? 'bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300'
                    : 'text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800'
                }`}
              >
                {item.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => handleNav('/advertise')}
              className="mt-1 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-left text-sm font-bold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
            >
              <Megaphone className="h-4 w-4" />
              <span>{lang === 'hi' ? 'अपने व्यापार का विज्ञापन दें' : 'Get Your Business Advertised'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                handleNav(hasProProfile ? '/professional-dashboard' : '/register-professional')
              }
              className="mt-1 flex items-center gap-2 rounded-xl bg-orange-50 px-3 py-2.5 text-left text-sm font-bold text-orange-700 dark:bg-orange-950/40 dark:text-orange-300"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{hasProProfile ? t.nav.proDash : lang === 'hi' ? 'प्रोफेशनल पंजीकरण' : 'Register Your Service'}</span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNav('/admin')}
                className="flex items-center gap-2 rounded-xl bg-teal-50 px-3 py-2.5 text-left text-sm font-bold text-teal-700 dark:bg-teal-950/40 dark:text-teal-300"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{t.nav.adminDash}</span>
              </button>
            )}

            <a
              href="tel:+918588040728"
              className="mt-2 flex items-center justify-between rounded-2xl bg-teal-700 px-4 py-3.5 text-base font-extrabold text-white shadow-md hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <span className="flex items-center gap-2.5">
                <Phone className="h-5 w-5 text-emerald-200" />
                <span>{lang === 'hi' ? 'अभी कॉल करें' : 'Call us now'}</span>
              </span>
              <span className="tabular-nums tracking-wide">8588040728</span>
            </a>

            <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3 dark:border-stone-800">
              <span className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
                <MapPin className="h-4 w-4 text-orange-600" />
                {lang === 'hi' ? 'शहर चुनें' : 'City'}
              </span>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-800 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
              >
                <option value="">{lang === 'hi' ? 'सभी शहर' : 'All India'}</option>
                {(bootstrap?.cities || []).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-2 flex items-center justify-between pt-2">
              <span className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
                <Globe className="h-4 w-4" />
                {lang === 'en' ? 'Language' : 'भाषा'}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    lang === 'en'
                      ? 'bg-stone-900 text-white dark:bg-orange-600'
                      : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    lang === 'hi'
                      ? 'bg-stone-900 text-white dark:bg-orange-600'
                      : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200'
                  }`}
                >
                  हिंदी
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
