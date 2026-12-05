import React, { useEffect, useState } from 'react';
import { Clock, Heart, MessageSquare, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CustomerDashboardPage: React.FC = () => {
  const {
    lang,
    setLang,
    authUser,
    dashboard,
    refreshDashboard,
    getIdToken,
    toggleFavorite,
    navigate,
    showToast,
  } = useApp();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (dashboard?.user) {
      setName(dashboard.user.name || '');
      setPhone(dashboard.user.phone || '');
      setCity(dashboard.user.city || '');
    }
  }, [dashboard]);

  if (!authUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-stone-200 bg-white p-8 dark:border-stone-800 dark:bg-[#131720]">
          <h1 className="font-display text-2xl font-extrabold text-stone-950 dark:text-white">
            {lang === 'hi' ? 'ग्राहक डैशबोर्ड' : 'Customer Dashboard'}
          </h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            {lang === 'hi'
              ? 'अपने सहेजे गए प्रोफेशनल, पूछताछ और हालिया खोजें देखने के लिए साइन इन करें।'
              : 'Sign in to view your saved professionals, sent enquiries, and recent searches.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="mt-6 rounded-xl bg-orange-600 px-6 py-3 text-sm font-bold text-white hover:bg-orange-700"
          >
            {lang === 'hi' ? 'लॉगिन / साइन अप करें' : 'Sign In / Create Account'}
          </button>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ name, phone, city, preferredLanguage: lang }),
      });
      if (res.ok) {
        await refreshDashboard();
        showToast(lang === 'hi' ? 'प्रोफ़ाइल सहेजी गई' : 'Account details updated');
      }
    } finally {
      setSaving(false);
    }
  };

  const clearHistory = async () => {
    const token = await getIdToken();
    await fetch('/api/recent-searches', {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    await refreshDashboard();
    showToast(lang === 'hi' ? 'खोज इतिहास साफ़ किया गया' : 'Recent searches cleared');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-stone-950 dark:text-white">
            {lang === 'hi' ? 'ग्राहक डैशबोर्ड' : 'Customer Dashboard'}
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            {authUser.name} · {authUser.email}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/find')}
          className="rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-700 whitespace-nowrap shrink-0"
        >
          {lang === 'hi' ? 'नए प्रोफेशनल खोजें' : 'Find More Professionals'}
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <section className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-[#131720]">
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-orange-600" />
              <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                {lang === 'hi' ? 'सहेजे गए पसंदीदा प्रोफेशनल' : 'Saved Favourite Professionals'}
              </h2>
            </div>

            {!dashboard?.favorites.length ? (
              <p className="mt-4 text-sm text-stone-500 dark:text-stone-400">
                {lang === 'hi'
                  ? 'आपने अभी तक किसी प्रोफेशनल को सहेजा नहीं है।'
                  : 'You have not saved any favourite professionals yet.'}
              </p>
            ) : (
              <div className="mt-4 divide-y divide-stone-100 dark:divide-stone-800">
                {dashboard.favorites.map((fav) => (
                  <div
                    key={fav.favoriteId}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => navigate(`/professional/${fav.id}`)}
                        className="font-display text-sm font-extrabold text-stone-900 hover:text-orange-600 dark:text-white"
                      >
                        {fav.fullName}
                      </button>
                      <p className="text-xs text-stone-500 dark:text-stone-400">
                        {lang === 'hi' ? fav.occupationNameHi : fav.occupationNameEn} ·{' '}
                        {fav.city} · {fav.expectedCharges}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/professional/${fav.id}`)}
                        className="rounded-lg bg-stone-100 px-3 py-1.5 text-xs font-bold text-stone-800 dark:bg-stone-800 dark:text-stone-200"
                      >
                        {lang === 'hi' ? 'प्रोफ़ाइल' : 'View'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(fav.id)}
                        className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-bold text-red-600 dark:border-stone-700"
                      >
                        {lang === 'hi' ? 'हटाएं' : 'Remove'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-[#131720]">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-teal-600" />
              <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                {lang === 'hi' ? 'भेजी गई सेवा पूछताछ' : 'Your Service Enquiries'}
              </h2>
            </div>

            {!dashboard?.enquiries.length ? (
              <p className="mt-4 text-sm text-stone-500 dark:text-stone-400">
                {lang === 'hi'
                  ? 'कोई पूछताछ नहीं भेजी गई है।'
                  : 'No enquiries sent yet.'}
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {dashboard.enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="rounded-2xl border border-stone-100 bg-[#FAF8F5] p-4 dark:border-stone-800 dark:bg-[#0B0E14]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/professional/${enq.professionalId}`)}
                        className="text-sm font-extrabold text-stone-900 hover:underline dark:text-white"
                      >
                        {enq.professionalName}
                      </button>
                      <span className="text-xs font-bold uppercase text-teal-700 dark:text-teal-400">
                        {enq.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      {lang === 'hi' ? enq.occupationNameHi : enq.occupationNameEn} ·{' '}
                      {new Date(enq.createdAt).toLocaleDateString()}
                    </p>
                    <p className="mt-2 text-sm text-stone-700 dark:text-stone-300">
                      {enq.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-[#131720]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-stone-500" />
                <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                  {lang === 'hi' ? 'हालिया खोजें' : 'Recent Searches'}
                </h2>
              </div>
              {Boolean(dashboard?.recentSearches.length) && (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="inline-flex items-center gap-1 text-xs font-bold text-stone-500 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{lang === 'hi' ? 'साफ़ करें' : 'Clear'}</span>
                </button>
              )}
            </div>

            {!dashboard?.recentSearches.length ? (
              <p className="mt-4 text-sm text-stone-500 dark:text-stone-400">
                {lang === 'hi' ? 'कोई हालिया खोज नहीं।' : 'No recent searches recorded yet.'}
              </p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {dashboard.recentSearches.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      const p = new URLSearchParams();
                      if (s.queryText) p.set('q', s.queryText);
                      if (s.categorySlug) p.set('category', s.categorySlug);
                      if (s.city) p.set('city', s.city);
                      navigate(`/find?${p.toString()}`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-stone-800 hover:border-orange-400 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
                  >
                    <Search className="h-3 w-3 text-orange-600" />
                    <span>
                      {s.queryText}
                      {s.city ? ` · ${s.city}` : ''}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="lg:col-span-4">
          <div className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-[#131720]">
            <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
              {lang === 'hi' ? 'खाता सेटिंग्स' : 'Account Preferences'}
            </h2>
            <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-600 dark:text-stone-300">
                  {lang === 'hi' ? 'नाम' : 'Display Name'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm text-stone-900 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-600 dark:text-stone-300">
                  {lang === 'hi' ? 'मोबाइल नंबर' : 'Phone Number'}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm text-stone-900 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-600 dark:text-stone-300">
                  {lang === 'hi' ? 'शहर' : 'Default City'}
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm text-stone-900 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-600 dark:text-stone-300">
                  {lang === 'hi' ? 'पसंदीदा भाषा' : 'Preferred Language'}
                </label>
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value as 'en' | 'hi')}
                  className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm text-stone-900 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                >
                  <option value="en">English</option>
                  <option value="hi">हिंदी</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-orange-600 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
              >
                {saving ? '...' : lang === 'hi' ? 'सहेजें' : 'Save Preferences'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
