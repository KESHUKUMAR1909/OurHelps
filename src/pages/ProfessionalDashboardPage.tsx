import React, { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  PlusCircle,
  Power,
  Settings,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ProviderJob {
  id: number;
  titleEn: string;
  titleHi: string;
  departmentEn: string;
  city: string;
  jobType: string;
  experience: string;
  salaryRange: string;
  skills: string;
  descriptionEn: string;
  status?: 'pending' | 'approved' | 'rejected';
  isActive: boolean;
  createdAt: string;
}

interface ProviderJobApplication {
  id: number;
  jobId: number | null;
  jobTitle: string;
  applicantName: string;
  email: string;
  phone: string;
  city: string;
  experience: string;
  preferredRole: string;
  portfolioUrl: string;
  coverNote: string;
  cvFileName: string;
  cvMimeType: string;
  cvFileSize: number;
  cvDataUrl: string;
  status: string;
  createdAt: string;
}

interface ProMeResponse {
  profile: {
    id: number;
    fullName: string;
    city: string;
    locality: string;
    pinCode: string;
    expectedCharges: string;
    workingHours: string;
    serviceModes?: string;
    skills: string;
    serviceDescription: string;
    isAvailable?: boolean;
    status: string;
    isVerified: boolean;
    ratingAvg: number;
    reviewCount: number;
    occupationNameEn?: string;
    occupationNameHi?: string;
    categoryNameEn?: string;
    categoryNameHi?: string;
  } | null;
  enquiries: Array<{
    id: number;
    senderName: string;
    senderPhone: string;
    senderEmail: string;
    city: string;
    message: string;
    status: string;
    createdAt: string;
  }>;
  reviews: Array<{
    id: number;
    customerName: string;
    rating: number;
    comment: string;
    createdAt: string;
  }>;
}

export const ProfessionalDashboardPage: React.FC = () => {
  const { lang, authUser, getIdToken, navigate, showToast } = useApp();
  const [data, setData] = useState<ProMeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [enquiryFilter, setEnquiryFilter] = useState<'all' | 'new' | 'contacted' | 'resolved'>('all');

  // Quick edit fields
  const [charges, setCharges] = useState('');
  const [hours, setHours] = useState('');
  const [modes, setModes] = useState('');
  const [skills, setSkills] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  // Service Provider Job Posting & Private Applications
  const [myJobs, setMyJobs] = useState<ProviderJob[]>([]);
  const [jobApplications, setJobApplications] = useState<ProviderJobApplication[]>([]);
  const [jobTitleEn, setJobTitleEn] = useState('');
  const [jobCity, setJobCity] = useState('');
  const [jobType, setJobType] = useState('Full-Time');
  const [jobExp, setJobExp] = useState('0–2 years');
  const [jobSalary, setJobSalary] = useState('');
  const [jobSkills, setJobSkills] = useState('');
  const [jobDescEn, setJobDescEn] = useState('');
  const [postingJob, setPostingJob] = useState(false);

  const loadProDash = useCallback(async () => {
    if (!authUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const token = await getIdToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
      const [res, jobsRes, appsRes] = await Promise.all([
        fetch('/api/professional/me', { headers }),
        fetch('/api/professional/jobs', { headers }),
        fetch('/api/professional/job-applications', { headers }),
      ]);
      if (res.ok) {
        const json = (await res.json()) as ProMeResponse;
        setData(json);
        if (json.profile) {
          setCharges(json.profile.expectedCharges);
          setHours(json.profile.workingHours);
          setModes(json.profile.serviceModes || 'Home Visit / On-Site');
          setSkills(json.profile.skills);
          setJobCity((prev) => prev || json.profile?.city || '');
        }
      }
      if (jobsRes.ok) {
        setMyJobs(await jobsRes.json());
      }
      if (appsRes.ok) {
        setJobApplications(await appsRes.json());
      }
    } finally {
      setLoading(false);
    }
  }, [authUser, getIdToken]);

  useEffect(() => {
    loadProDash();
  }, [loadProDash]);

  const updateEnquiryStatus = async (id: number, status: string) => {
    const token = await getIdToken();
    const res = await fetch(`/api/professional/enquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(lang === 'hi' ? 'स्थिति अपडेट हुई' : 'Enquiry status updated');
      loadProDash();
    }
  };

  const toggleAvailability = async () => {
    if (!data?.profile) return;
    const token = await getIdToken();
    const nextVal = !(data.profile.isAvailable !== false);
    const res = await fetch('/api/professional/me', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ isAvailable: nextVal }),
    });
    if (res.ok) {
      showToast(
        nextVal
          ? lang === 'hi'
            ? 'अब आप सेवाओं के लिए उपलब्ध दिख रहे हैं'
            : 'Marked as Available Now'
          : lang === 'hi'
            ? 'स्थिति व्यस्त (Busy) में बदली गई'
            : 'Marked as Currently Busy'
      );
      loadProDash();
    }
  };

  const saveQuickSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/professional/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          expectedCharges: charges,
          workingHours: hours,
          serviceModes: modes,
          skills,
        }),
      });
      if (res.ok) {
        showToast(lang === 'hi' ? 'सेवा विवरण अपडेट हो गया' : 'Service settings saved');
        loadProDash();
      }
    } finally {
      setSavingSettings(false);
    }
  };

  if (!authUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-stone-200 bg-white p-8 dark:border-stone-800 dark:bg-[#131720]">
          <h1 className="font-display text-2xl font-extrabold text-stone-950 dark:text-white">
            {lang === 'hi' ? 'सेवा प्रदाता एडमिन पैनल' : 'Service Provider Admin Portal'}
          </h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            {lang === 'hi'
              ? 'अपनी प्रोफ़ाइल, शुल्क, उपलब्धता और ग्राहक पूछताछ प्रबंधित करने के लिए साइन इन करें।'
              : 'Sign in to manage your service listing, rates, availability, and customer leads.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="rounded-xl bg-orange-600 px-6 py-3 text-sm font-bold text-white hover:bg-orange-700"
            >
              {lang === 'hi' ? 'लॉगिन करें' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/register-professional')}
              className="rounded-xl border border-stone-200 px-6 py-3 text-sm font-bold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200"
            >
              {lang === 'hi' ? 'नया पंजीकरण करें' : 'Register New Service'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-48 animate-pulse rounded-3xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-[#131720]" />
      </div>
    );
  }

  if (!data?.profile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-stone-200 bg-white p-8 dark:border-stone-800 dark:bg-[#131720]">
          <h1 className="font-display text-2xl font-extrabold text-stone-950 dark:text-white">
            {lang === 'hi' ? 'अभी प्रोफेशनल प्रोफ़ाइल नहीं बनी है' : 'No Service Profile Yet'}
          </h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            {lang === 'hi'
              ? 'ग्राहकों तक पहुँचने के लिए अपनी सेवा प्रोफ़ाइल पंजीकृत करें।'
              : 'Complete the 3-step onboarding form to list your service and start receiving direct enquiries.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/register-professional')}
            className="mt-6 rounded-xl bg-orange-600 px-6 py-3 text-sm font-bold text-white hover:bg-orange-700"
          >
            {lang === 'hi' ? 'प्रोफ़ाइल बनाएं' : 'Create Service Profile'}
          </button>
        </div>
      </div>
    );
  }

  const { profile, enquiries, reviews } = data;
  const newCount = enquiries.filter((e) => e.status === 'new').length;
  const visibleEnquiries =
    enquiryFilter === 'all' ? enquiries : enquiries.filter((e) => e.status === enquiryFilter);
  const isAvailable = profile.isAvailable !== false;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-[#131720] sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-950 dark:text-white">
              {profile.fullName}
            </h1>
            {profile.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{lang === 'hi' ? 'सत्यापित' : 'Verified'}</span>
              </span>
            )}
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                profile.status === 'approved'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : profile.status === 'pending'
                    ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                    : 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
              }`}
            >
              {profile.status}
            </span>
          </div>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            {lang === 'hi' ? profile.occupationNameHi : profile.occupationNameEn} · {profile.city} ({profile.pinCode})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={toggleAvailability}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors ${
              isAvailable
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'border-stone-200 bg-stone-100 text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            <span>
              {isAvailable
                ? lang === 'hi'
                  ? 'उपलब्ध (Available)'
                  : 'Available Now'
                : lang === 'hi'
                  ? 'व्यस्त (Busy)'
                  : 'Busy / Offline'}
            </span>
          </button>

          {profile.status === 'approved' && (
            <button
              type="button"
              onClick={() => navigate(`/professional/${profile.id}`)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{lang === 'hi' ? 'सार्वजनिक पेज' : 'Public Listing'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('/register-professional')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-stone-800 dark:bg-orange-600 dark:hover:bg-orange-700"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{lang === 'hi' ? 'पूरी प्रोफ़ाइल संपादित करें' : 'Full Profile Editor'}</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-[#131720]">
          <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
            {lang === 'hi' ? 'नई पूछताछ' : 'New Enquiries'}
          </p>
          <p className="mt-1 font-mono-num text-2xl font-extrabold text-orange-600 dark:text-orange-400">
            {newCount}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-[#131720]">
          <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
            {lang === 'hi' ? 'कुल पूछताछ' : 'Total Leads'}
          </p>
          <p className="mt-1 font-mono-num text-2xl font-extrabold text-stone-950 dark:text-white">
            {enquiries.length}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-[#131720]">
          <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
            {lang === 'hi' ? 'औसत रेटिंग' : 'Average Rating'}
          </p>
          <p className="mt-1 font-mono-num text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {profile.ratingAvg > 0 ? `${profile.ratingAvg.toFixed(1)} ★` : '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-[#131720]">
          <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
            {lang === 'hi' ? 'ग्राहक समीक्षाएं' : 'Customer Reviews'}
          </p>
          <p className="mt-1 font-mono-num text-2xl font-extrabold text-stone-950 dark:text-white">
            {profile.reviewCount}
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Incoming Enquiries */}
        <section className="lg:col-span-7 rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-[#131720]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-orange-600" />
              <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                {lang === 'hi' ? 'प्राप्त ग्राहक पूछताछ' : 'Customer Enquiries'} (
                <span className="tabular-nums">{visibleEnquiries.length}</span>)
              </h2>
            </div>

            <div className="flex gap-1.5">
              {(['all', 'new', 'contacted', 'resolved'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setEnquiryFilter(st)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold capitalize ${
                    enquiryFilter === st
                      ? 'bg-stone-900 text-white dark:bg-orange-600'
                      : 'bg-[#FAF8F5] text-stone-600 dark:bg-stone-800 dark:text-stone-300'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {visibleEnquiries.length === 0 ? (
            <p className="mt-6 text-sm text-stone-500 dark:text-stone-400">
              {lang === 'hi'
                ? 'इस श्रेणी में कोई ग्राहक पूछताछ नहीं है।'
                : 'No enquiries in this view yet.'}
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {visibleEnquiries.map((enq) => {
                const wa = enq.senderPhone.replace(/\D/g, '');
                return (
                  <div
                    key={enq.id}
                    className="rounded-2xl border border-stone-100 bg-[#FAF8F5] p-4 dark:border-stone-800 dark:bg-[#0B0E14]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold text-stone-900 dark:text-white">
                          {enq.senderName}
                        </p>
                        <p className="text-xs text-stone-500 tabular-nums">
                          {enq.senderPhone} {enq.city ? `· ${enq.city}` : ''} ·{' '}
                          {new Date(enq.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <select
                        value={enq.status}
                        onChange={(e) => updateEnquiryStatus(enq.id, e.target.value)}
                        className="h-8 rounded-lg border border-stone-200 bg-white px-2.5 text-xs font-bold text-stone-800 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                    <p className="mt-2.5 text-sm text-stone-700 dark:text-stone-300">
                      {enq.message}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a
                        href={`tel:${enq.senderPhone}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                      >
                        <Phone className="h-3 w-3" />
                        <span>Call</span>
                      </a>
                      {wa && (
                        <a
                          href={`https://wa.me/${wa}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Quick Service Admin & Reviews */}
        <div className="space-y-6 lg:col-span-5">
          {/* Quick Rates & Hours Settings */}
          <section className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-[#131720]">
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-teal-600" />
              <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                {lang === 'hi' ? 'त्वरित सेवा सेटिंग्स' : 'Quick Service Controls'}
              </h2>
            </div>

            <form onSubmit={saveQuickSettings} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-600 dark:text-stone-300">
                  {lang === 'hi' ? 'अनुमानित शुल्क' : 'Expected Charges'}
                </label>
                <input
                  type="text"
                  required
                  value={charges}
                  onChange={(e) => setCharges(e.target.value)}
                  className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-stone-600 dark:text-stone-300">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {lang === 'hi' ? 'कार्य समय' : 'Working Hours'}
                  </span>
                </label>
                <input
                  type="text"
                  required
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-stone-600 dark:text-stone-300">
                  {lang === 'hi' ? 'सेवा का तरीका' : 'Service Mode'}
                </label>
                <input
                  type="text"
                  value={modes}
                  onChange={(e) => setModes(e.target.value)}
                  className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-stone-600 dark:text-stone-300">
                  {lang === 'hi' ? 'कौशल टैग' : 'Skills'}
                </label>
                <input
                  type="text"
                  required
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                />
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="w-full rounded-xl bg-orange-600 py-2.5 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-60"
              >
                {savingSettings
                  ? '...'
                  : lang === 'hi'
                    ? 'बदलाव सहेजें'
                    : 'Update Rates & Hours'}
              </button>
            </form>
          </section>

          {/* Customer Reviews */}
          <section className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-[#131720]">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-500" />
              <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                {lang === 'hi' ? 'ग्राहक समीक्षाएं' : 'Customer Reviews'} (
                <span className="tabular-nums">{reviews.length}</span>)
              </h2>
            </div>

            {reviews.length === 0 ? (
              <p className="mt-4 text-sm text-stone-500 dark:text-stone-400">
                {lang === 'hi' ? 'अभी कोई समीक्षा नहीं है।' : 'No reviews yet.'}
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="border-b border-stone-100 pb-3.5 last:border-b-0 dark:border-stone-800"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-stone-900 dark:text-white">
                        {rev.customerName}
                      </span>
                      <span className="text-xs font-bold text-amber-600 tabular-nums">
                        {rev.rating} / 5 ★
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-300">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Service Provider Job Posting (Requires Admin Approval) */}
      <section className="mt-8 rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-[#131720]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-orange-600" />
            <div>
              <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                {lang === 'hi'
                  ? 'सहायक / कर्मचारी के लिए नौकरी पोस्ट करें'
                  : 'Post a Job Opening (Hire Helpers / Staff)'}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {lang === 'hi'
                  ? 'सेवा प्रदाता द्वारा जोड़ी गई नौकरियां एडमिन की स्वीकृति के बाद लाइव होंगी।'
                  : 'Jobs posted by service providers appear on the Jobs page after Admin approval.'}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
            {lang === 'hi' ? 'एडमिन स्वीकृति आवश्यक' : 'Admin Approval Required'}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setPostingJob(true);
              try {
                const token = await getIdToken();
                const res = await fetch('/api/professional/jobs', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                  },
                  body: JSON.stringify({
                    titleEn: jobTitleEn,
                    departmentEn: profile.categoryNameEn || 'Service & Field Work',
                    city: jobCity,
                    jobType,
                    experience: jobExp,
                    salaryRange: jobSalary,
                    skills: jobSkills,
                    descriptionEn: jobDescEn,
                  }),
                });
                const json = await res.json();
                if (!res.ok) {
                  showToast(json.error || 'Could not post job', 'error');
                } else {
                  showToast(
                    lang === 'hi'
                      ? 'नौकरी सबमिट की गई! एडमिन स्वीकृति के बाद प्रकाशित होगी।'
                      : 'Job submitted for Admin approval!'
                  );
                  setJobTitleEn('');
                  setJobSalary('');
                  setJobSkills('');
                  setJobDescEn('');
                  loadProDash();
                }
              } finally {
                setPostingJob(false);
              }
            }}
            className="lg:col-span-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            <input
              type="text"
              required
              value={jobTitleEn}
              onChange={(e) => setJobTitleEn(e.target.value)}
              placeholder={lang === 'hi' ? 'पद का नाम (जैसे Electrician Helper) *' : 'Job Title (e.g. Assistant Electrician) *'}
              className="sm:col-span-2 h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
            />
            <input
              type="text"
              required
              value={jobCity}
              onChange={(e) => setJobCity(e.target.value)}
              placeholder={lang === 'hi' ? 'शहर *' : 'City / Location *'}
              className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
            />
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
            >
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time / Contract">Part-Time / Contract</option>
              <option value="Remote">Remote</option>
            </select>
            <input
              type="text"
              value={jobExp}
              onChange={(e) => setJobExp(e.target.value)}
              placeholder={lang === 'hi' ? 'अनुभव' : 'Experience (e.g. 0–2 yrs)'}
              className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
            />
            <input
              type="text"
              value={jobSalary}
              onChange={(e) => setJobSalary(e.target.value)}
              placeholder={lang === 'hi' ? 'वेतन (जैसे ₹15,000/माह)' : 'Salary (e.g. ₹15,000/month)'}
              className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
            />
            <input
              type="text"
              value={jobSkills}
              onChange={(e) => setJobSkills(e.target.value)}
              placeholder={lang === 'hi' ? 'आवश्यक कौशल' : 'Required Skills (comma separated)'}
              className="sm:col-span-2 h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
            />
            <textarea
              rows={3}
              required
              value={jobDescEn}
              onChange={(e) => setJobDescEn(e.target.value)}
              placeholder={lang === 'hi' ? 'कार्य का विवरण लिखें *' : 'Describe job responsibilities & timing *'}
              className="sm:col-span-2 rounded-xl border border-stone-200 bg-[#FAF8F5] p-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
            />
            <button
              type="submit"
              disabled={postingJob}
              className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-2.5 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-60"
            >
              <PlusCircle className="h-4 w-4" />
              <span>
                {postingJob
                  ? '...'
                  : lang === 'hi'
                    ? 'एडमिन स्वीकृति के लिए भेजें'
                    : 'Submit Job for Admin Approval'}
              </span>
            </button>
          </form>

          {/* My Posted Jobs Status */}
          <div className="lg:col-span-6 space-y-3">
            <h3 className="text-sm font-extrabold text-stone-800 dark:text-stone-200">
              {lang === 'hi' ? 'मेरे द्वारा पोस्ट की गई नौकरियां' : 'Your Submitted Job Listings'} ({myJobs.length})
            </h3>
            {myJobs.length === 0 ? (
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {lang === 'hi'
                  ? 'आपने अभी तक कोई नौकरी पोस्ट नहीं की है।'
                  : 'You have not posted any job openings yet.'}
              </p>
            ) : (
              myJobs.map((j) => (
                <div
                  key={j.id}
                  className="rounded-2xl border border-stone-100 bg-[#FAF8F5] p-4 text-xs dark:border-stone-800 dark:bg-[#0B0E14]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-extrabold text-stone-900 dark:text-white">
                        {j.titleEn}
                      </p>
                      <p className="mt-0.5 text-stone-500">
                        {j.city} · {j.jobType} {j.salaryRange ? `· ${j.salaryRange}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          j.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : j.status === 'rejected'
                              ? 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                              : 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                        }`}
                      >
                        {j.status || 'pending'}
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          const token = await getIdToken();
                          await fetch(`/api/professional/jobs/${j.id}`, {
                            method: 'DELETE',
                            headers: token ? { Authorization: `Bearer ${token}` } : {},
                          });
                          showToast('Job deleted');
                          loadProDash();
                        }}
                        className="text-red-600 hover:text-red-700"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Private Job Applications & CVs (Visible ONLY to the Job Poster) */}
      <section className="mt-8 rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-[#131720]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-teal-600" />
            <div>
              <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                {lang === 'hi'
                  ? 'आपकी नौकरियों के लिए प्राप्त आवेदन और CV'
                  : 'Applications & CVs Received for Your Jobs'}{' '}
                (<span className="tabular-nums">{jobApplications.length}</span>)
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {lang === 'hi'
                  ? 'ये आवेदन और CV केवल आपके लिए निजी हैं — सुपर एडमिन भी इन्हें नहीं देख सकते।'
                  : 'Private to your account only — not even the platform Super Admin can view your job applicants.'}
              </p>
            </div>
          </div>
        </div>

        {jobApplications.length === 0 ? (
          <p className="mt-4 text-sm text-stone-500 dark:text-stone-400">
            {lang === 'hi'
              ? 'अभी तक आपकी पोस्ट की गई नौकरियों के लिए कोई आवेदन नहीं आया है।'
              : 'No applications received for your posted jobs yet.'}
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {jobApplications.map((app) => (
              <div
                key={app.id}
                className="rounded-2xl border border-stone-100 bg-[#FAF8F5] p-4 text-xs dark:border-stone-800 dark:bg-[#0B0E14]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-stone-900 dark:text-white">
                      {app.applicantName} —{' '}
                      <span className="text-orange-600">{app.jobTitle}</span>
                    </p>
                    <p className="mt-0.5 text-stone-500">
                      {app.email} · {app.phone} {app.city ? `· ${app.city}` : ''}
                      {app.experience ? ` · Exp: ${app.experience}` : ''}
                    </p>
                    {app.preferredRole && (
                      <p className="mt-1 text-stone-600 dark:text-stone-400">
                        Role / Skill: <strong>{app.preferredRole}</strong>
                      </p>
                    )}
                    {app.portfolioUrl && (
                      <p className="mt-1">
                        <a
                          href={app.portfolioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-orange-600 hover:underline"
                        >
                          {app.portfolioUrl}
                        </a>
                      </p>
                    )}
                    {app.coverNote && (
                      <p className="mt-1.5 text-stone-700 dark:text-stone-300">
                        {app.coverNote}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {app.cvDataUrl && (
                      <a
                        href={app.cvDataUrl}
                        download={app.cvFileName || 'resume.pdf'}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 font-bold text-white hover:bg-teal-800"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download CV ({app.cvFileName})</span>
                      </a>
                    )}
                    <select
                      value={app.status}
                      onChange={async (e) => {
                        const token = await getIdToken();
                        const r = await fetch(`/api/professional/job-applications/${app.id}`, {
                          method: 'PATCH',
                          headers: {
                            'Content-Type': 'application/json',
                            ...(token ? { Authorization: `Bearer ${token}` } : {}),
                          },
                          body: JSON.stringify({ status: e.target.value }),
                        });
                        if (r.ok) {
                          showToast(lang === 'hi' ? 'आवेदन स्थिति अपडेट हुई' : 'Application status updated');
                          loadProDash();
                        }
                      }}
                      className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 font-bold dark:border-stone-700 dark:bg-stone-900"
                    >
                      <option value="new">New</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
