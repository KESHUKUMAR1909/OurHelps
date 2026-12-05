import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Edit3, Mail, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ProMeResponse {
  profile: {
    id: number;
    fullName: string;
    city: string;
    pinCode: string;
    expectedCharges: string;
    workingHours: string;
    status: string;
    isVerified: boolean;
    ratingAvg: number;
    reviewCount: number;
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
  const { lang, firebaseUser, getIdToken, loginWithGoogle, navigate, showToast } = useApp();
  const [data, setData] = useState<ProMeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProDash = useCallback(async () => {
    if (!firebaseUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/professional/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, [firebaseUser, getIdToken]);

  useEffect(() => {
    loadProDash();
  }, [loadProDash]);

  const updateEnquiryStatus = async (id: number, status: string) => {
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch(`/api/professional/enquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(lang === 'hi' ? 'स्थिति अपडेट हुई' : 'Enquiry status updated');
      loadProDash();
    }
  };

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            {lang === 'hi' ? 'प्रोफेशनल डैशबोर्ड' : 'Professional Dashboard'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {lang === 'hi'
              ? 'अपनी प्रोफ़ाइल और ग्राहक पूछताछ देखने के लिए Google से साइन इन करें।'
              : 'Sign in with Google to manage your professional listing and enquiries.'}
          </p>
          <button
            type="button"
            onClick={loginWithGoogle}
            className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white"
          >
            {lang === 'hi' ? 'Google से लॉगिन करें' : 'Continue with Google'}
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      </div>
    );
  }

  if (!data?.profile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            {lang === 'hi' ? 'अभी प्रोफेशनल प्रोफ़ाइल नहीं बनी है' : 'No Professional Profile Yet'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {lang === 'hi'
              ? 'ग्राहकों तक पहुँचने के लिए अपनी सेवा प्रोफ़ाइल पंजीकृत करें।'
              : 'Create your professional profile to start receiving direct customer enquiries.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/register-professional')}
            className="mt-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white"
          >
            {lang === 'hi' ? 'प्रोफ़ाइल बनाएं' : 'Create Professional Profile'}
          </button>
        </div>
      </div>
    );
  }

  const { profile, enquiries, reviews } = data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
              {profile.fullName}
            </h1>
            {profile.isVerified && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-indigo-300">
                <CheckCircle2 className="h-4 w-4" />
                <span>{lang === 'hi' ? 'सत्यापित' : 'Verified'}</span>
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {profile.city} ({profile.pinCode}) · Status:{' '}
            <strong className="uppercase">{profile.status}</strong> ·{' '}
            <span className="tabular-nums">
              {profile.ratingAvg > 0 ? `${profile.ratingAvg.toFixed(1)} ★` : 'No ratings yet'} (
              {profile.reviewCount})
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/register-professional')}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap shrink-0"
        >
          <Edit3 className="h-4 w-4" />
          <span>{lang === 'hi' ? 'प्रोफ़ाइल संपादित करें' : 'Edit Profile'}</span>
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Incoming Enquiries */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-blue-600 dark:text-indigo-400" />
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              {lang === 'hi' ? 'प्राप्त ग्राहक पूछताछ' : 'Incoming Customer Enquiries'} (
              <span className="tabular-nums">{enquiries.length}</span>)
            </h2>
          </div>

          {enquiries.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              {lang === 'hi'
                ? 'अभी तक कोई ग्राहक पूछताछ प्राप्त नहीं हुई है।'
                : 'No customer enquiries received yet.'}
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {enq.senderName}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {enq.senderPhone} {enq.city ? `· ${enq.city}` : ''} ·{' '}
                        {new Date(enq.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <select
                      value={enq.status}
                      onChange={(e) => updateEnquiryStatus(enq.id, e.target.value)}
                      className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                  <p className="mt-2.5 text-sm text-slate-700 dark:text-slate-300">
                    {enq.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Customer Reviews */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 text-amber-500" />
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              {lang === 'hi' ? 'ग्राहक समीक्षाएं' : 'Customer Reviews'} (
              <span className="tabular-nums">{reviews.length}</span>)
            </h2>
          </div>

          {reviews.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              {lang === 'hi' ? 'अभी कोई समीक्षा नहीं है।' : 'No reviews yet.'}
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="border-b border-slate-100 pb-3.5 last:border-b-0 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {rev.customerName}
                    </span>
                    <span className="text-xs font-semibold text-amber-600 tabular-nums">
                      {rev.rating} / 5 ★
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
