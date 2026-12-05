import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Mic, MicOff, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../i18n/translations';

interface SearchBarProps {
  initialQuery?: string;
  initialCategory?: string;
  initialCity?: string;
  onSearch?: (params: { q: string; category: string; city: string }) => void;
  compact?: boolean;
}

interface SuggestionResult {
  occupations: Array<{ id: number; slug: string; nameEn: string; nameHi: string }>;
  cities: string[];
  professionals: Array<{
    id: number;
    fullName: string;
    city: string;
    occupationNameEn: string;
    occupationNameHi: string;
  }>;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  initialQuery = '',
  initialCategory = '',
  initialCity = '',
  onSearch,
  compact = false,
}) => {
  const { lang, bootstrap, navigate, firebaseUser, getIdToken, showToast } = useApp();
  const t = getCopy(lang);

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [city, setCity] = useState(initialCity);
  const [suggestions, setSuggestions] = useState<SuggestionResult | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [listening, setListening] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setCity(initialCity);
  }, [initialCity]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/suggestions?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = (await res.json()) as SuggestionResult;
          setSuggestions(data);
        }
      } catch {
        // ignore suggestion fetch errors
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  const recordSearch = async (qVal: string, catVal: string, cityVal: string) => {
    if (!firebaseUser || !qVal.trim()) return;
    try {
      const token = await getIdToken();
      if (!token) return;
      await fetch('/api/recent-searches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          queryText: qVal.trim(),
          categorySlug: catVal,
          city: cityVal.trim(),
        }),
      });
    } catch {
      // non-blocking
    }
  };

  const executeSearch = (qVal = query, catVal = category, cityVal = city) => {
    setShowSuggestions(false);
    recordSearch(qVal, catVal, cityVal);
    if (onSearch) {
      onSearch({ q: qVal, category: catVal, city: cityVal });
      return;
    }
    const params = new URLSearchParams();
    if (qVal.trim()) params.set('q', qVal.trim());
    if (catVal) params.set('category', catVal);
    if (cityVal.trim()) params.set('city', cityVal.trim());
    const qs = params.toString();
    navigate(qs ? `/find?${qs}` : '/find');
  };

  const handleVoiceSearch = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast(
        lang === 'hi'
          ? 'इस ब्राउज़र में वॉइस सर्च उपलब्ध नहीं है।'
          : 'Voice search is not supported in this browser.',
        'error'
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;
    setListening(true);

    recognition.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript || '';
      if (spoken) {
        setQuery(spoken);
        executeSearch(spoken, category, city);
      }
    };
    recognition.onerror = () => {
      setListening(false);
      showToast(lang === 'hi' ? 'आवाज़ स्पष्ट नहीं सुनाई दी।' : 'Could not capture voice input.', 'error');
    };
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const hasAnySuggestion =
    suggestions &&
    (suggestions.occupations.length > 0 ||
      suggestions.professionals.length > 0 ||
      suggestions.cities.length > 0);

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          executeSearch();
        }}
        className={`grid grid-cols-1 gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${
          compact ? 'lg:grid-cols-12' : 'lg:grid-cols-12'
        }`}
      >
        {/* 1. Occupation or Service */}
        <div className="relative flex items-center lg:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onFocus={() => setShowSuggestions(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowSuggestions(true);
            }}
            placeholder={t.hero.searchPlaceholder}
            aria-label={t.hero.searchPlaceholder}
            className="h-11 w-full rounded-xl bg-slate-50 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900"
          />
          <button
            type="button"
            onClick={handleVoiceSearch}
            title={lang === 'hi' ? 'आवाज़ से खोजें' : 'Voice Search'}
            aria-label={lang === 'hi' ? 'आवाज़ से खोजें' : 'Voice Search'}
            className={`absolute right-2 flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
              listening
                ? 'bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-300'
                : 'text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
        </div>

        {/* 2. Category Dropdown */}
        <div className="lg:col-span-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label={t.hero.categoryPlaceholder}
            className="h-11 w-full rounded-xl bg-slate-50 px-3.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900"
          >
            <option value="">{t.hero.categoryPlaceholder}</option>
            {bootstrap?.categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {lang === 'hi' ? cat.nameHi : cat.nameEn}
              </option>
            ))}
          </select>
        </div>

        {/* 3. City / Location */}
        <div className="relative flex items-center lg:col-span-2">
          <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            list="ourhelps-cities-list"
            placeholder={t.hero.cityPlaceholder}
            aria-label={t.hero.cityPlaceholder}
            className="h-11 w-full rounded-xl bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900"
          />
          <datalist id="ourhelps-cities-list">
            {bootstrap?.cities.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        {/* 4. Search Button */}
        <div className="lg:col-span-2">
          <button
            type="submit"
            className="h-11 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 text-sm font-semibold text-white hover:from-blue-700 hover:to-indigo-700 transition-colors whitespace-nowrap shrink-0"
          >
            {listening ? t.hero.voiceListening : t.hero.searchBtn}
          </button>
        </div>
      </form>

      {/* Instant Autocomplete Suggestions Dropdown */}
      {showSuggestions && hasAnySuggestion && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          {suggestions!.occupations.length > 0 && (
            <div className="mb-2">
              <div className="px-2 py-1 text-xs font-semibold text-slate-400">
                {lang === 'hi' ? 'सुझाए गए व्यवसाय' : 'Matching Occupations'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {suggestions!.occupations.map((occ) => (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() => {
                      const label = lang === 'hi' ? occ.nameHi : occ.nameEn;
                      setQuery(label);
                      executeSearch(occ.nameEn, category, city);
                    }}
                    className="flex items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-slate-800 hover:bg-blue-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <span className="font-medium">{lang === 'hi' ? occ.nameHi : occ.nameEn}</span>
                    <span className="text-xs text-slate-400">
                      {lang === 'hi' ? occ.nameEn : occ.nameHi}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {suggestions!.professionals.length > 0 && (
            <div className="border-t border-slate-100 pt-2 dark:border-slate-800">
              <div className="px-2 py-1 text-xs font-semibold text-slate-400">
                {lang === 'hi' ? 'प्रोफेशनल्स' : 'Professionals'}
              </div>
              {suggestions!.professionals.map((pro) => (
                <button
                  key={pro.id}
                  type="button"
                  onClick={() => {
                    setShowSuggestions(false);
                    navigate(`/professional/${pro.id}`);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-slate-800 hover:bg-blue-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span className="font-medium">{pro.fullName}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'hi' ? pro.occupationNameHi : pro.occupationNameEn} · {pro.city}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
