import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flag,
  Heart,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../i18n/translations';
import { ProfessionalDetail } from '../types';

export const ProfessionalDetailPage: React.FC<{ id: number }> = ({ id }) => {
  const { lang, navigate, firebaseUser, getIdToken, loginWithGoogle, favoriteIds, toggleFavorite, showToast } =
    useApp();
  const t = getCopy(lang);

  const [pro, setPro] = useState<ProfessionalDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  // Enquiry Form
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [enquiryCity, setEnquiryCity] = useState('');
  const [enquiryMsg, setEnquiryMsg] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState(''); // honeypot
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);

  // Review Form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Report Modal
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Incorrect Contact Info');
  const [reportDetails, setReportDetails] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/professionals/${id}`);
      if (res.ok) {
        setPro(await res.json());
      } else {
        setPro(null);
      }
    } catch {
      setPro(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pro) return;
    setSubmittingEnquiry(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          professionalId: pro.id,
          senderName,
          senderPhone,
          senderEmail,
          city: enquiryCity,
          message: enquiryMsg,
          websiteUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not send enquiry', 'error');
      } else {
        showToast(
          lang === 'hi'
            ? 'आपकी सेवा पूछताछ सफलतापूर्वक भेज दी गई!'
            : 'Service enquiry sent directly to the professional!'
        );
        setSenderName('');
        setSenderPhone('');
        setSenderEmail('');
        setEnquiryCity('');
        setEnquiryMsg('');
      }
    } catch {
      showToast('Failed to send enquiry', 'error');
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pro) return;
    const token = await getIdToken();
    if (!token) {
      showToast('Please sign in first', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/professionals/${pro.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not submit review', 'error');
      } else {
        showToast(lang === 'hi' ? 'समीक्षा सफलतापूर्वक जोड़ी गई!' : 'Review published!');
        setComment('');
        setRating(5);
        await loadDetail();
      }
    } catch {
      showToast('Failed to submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pro) return;
    setSubmittingReport(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          professionalId: pro.id,
          reason: reportReason,
          details: reportDetails,
          websiteUrl,
        }),
      });
      if (res.ok) {
        showToast(
          lang === 'hi'
            ? 'रिपोर्ट एडमिन समीक्षा के लिए भेज दी गई है।'
            : 'Report submitted for admin review.'
        );
        setReportOpen(false);
        setReportDetails('');
      } else {
        const d = await res.json();
        showToast(d.error || 'Could not submit report', 'error');
      }
    } catch {
      showToast('Failed to submit report', 'error');
    } finally {
      setSubmittingReport(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      </div>
    );
  }

  if (!pro) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {lang === 'hi' ? 'प्रोफ़ाइल नहीं मिली' : 'Professional Profile Not Found'}
        </h1>
        <button
          type="button"
          onClick={() => navigate('/find')}
          className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          {t.searchPage.title}
        </button>
      </div>
    );
  }

  const isSaved = favoriteIds.has(pro.id);
  const initials = pro.fullName
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const whatsappNum = pro.whatsapp.replace(/\D/g, '');
  const telNum = pro.mobile.replace(/\s+/g, '');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate('/find')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-700 dark:text-slate-400 dark:hover:text-indigo-300"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{lang === 'hi' ? 'खोज परिणामों पर वापस जाएं' : 'Back to Search Results'}</span>
      </button>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Profile Column */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                {pro.photoUrl && !imgError ? (
                  <img
                    src={pro.photoUrl}
                    alt={pro.fullName}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-20 w-20 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                  />
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 font-display text-2xl font-bold text-white">
                    {initials}
                  </div>
                )}

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-display text-2xl font-extrabold text-slate-950 dark:text-white">
                      {pro.fullName}
                    </h1>
                    {pro.isVerified && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-indigo-300">
                        <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-indigo-400" />
                        <span>{t.card.verified}</span>
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-base font-semibold text-indigo-700 dark:text-indigo-300">
                    {lang === 'hi' ? pro.occupationNameHi : pro.occupationNameEn}
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {lang === 'hi' ? pro.categoryNameHi : pro.categoryNameEn} ·{' '}
                    {pro.experienceYears} {t.card.yearsExp} · {pro.city}
                  </p>

                  <div className="mt-2.5 flex items-center gap-2 text-sm tabular-nums">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="font-bold text-slate-900 dark:text-white">
                      {pro.ratingAvg > 0 ? pro.ratingAvg.toFixed(1) : 'New'}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      ({pro.reviewCount} {t.card.reviews})
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleFavorite(pro.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isSaved
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? t.card.saved : t.card.save}</span>
              </button>
            </div>

            {/* Direct Contact Strip */}
            <div className="mt-6 grid grid-cols-1 gap-3 border-y border-slate-100 py-5 sm:grid-cols-3 dark:border-slate-800">
              <a
                href={`tel:${telNum}`}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                <Phone className="h-4 w-4" />
                <span>{t.card.callNow}</span>
              </a>
              <a
                href={`https://wa.me/${whatsappNum}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{t.card.whatsapp}</span>
              </a>
              <a
                href={`mailto:${pro.email}`}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Mail className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span>{lang === 'hi' ? 'ईमेल करें' : 'Email'}</span>
              </a>
            </div>

            {/* Details */}
            <div className="mt-6 space-y-6">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {t.profile.aboutService}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {pro.serviceDescription}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.profile.skills}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                    {pro.skills}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.profile.qualification}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                    {pro.qualification || (lang === 'hi' ? 'व्यावहारिक अनुभव' : 'Verified Field Experience')}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.profile.charges}
                  </h3>
                  <p className="mt-1.5 text-sm font-bold text-blue-700 dark:text-indigo-300 tabular-nums">
                    {pro.expectedCharges}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.profile.workingHours}
                  </h3>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <span>{pro.workingHours}</span>
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.profile.location}
                </h3>
                <p className="mt-1.5 flex items-start gap-2 text-sm text-slate-800 dark:text-slate-200">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-indigo-400" />
                  <span>
                    {pro.fullAddress} · {pro.city} ({pro.pinCode})
                  </span>
                </p>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {lang === 'hi' ? 'मोबाइल:' : 'Mobile:'} {pro.mobile} · WhatsApp: +{whatsappNum}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{t.profile.reportProfile}</span>
              </button>
            </div>
          </div>

          {/* Customer Reviews */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              {t.profile.reviewsTitle}
            </h2>

            {firebaseUser ? (
              <form
                onSubmit={handleReviewSubmit}
                className="mt-5 space-y-3 border-b border-slate-100 pb-6 dark:border-slate-800"
              >
                <div className="flex items-center gap-3">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {lang === 'hi' ? 'रेटिंग चुनें:' : 'Your Rating:'}
                  </label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1"
                        aria-label={`${star} stars`}
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={
                    lang === 'hi'
                      ? 'अपना अनुभव साझा करें...'
                      : 'Share your service experience...'
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submittingReview
                    ? '...'
                    : t.profile.writeReview}
                </button>
              </form>
            ) : (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5 dark:border-slate-800">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {t.profile.signInToReview}
                </p>
                <button
                  type="button"
                  onClick={loginWithGoogle}
                  className="rounded-xl border border-blue-600 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 dark:border-indigo-400 dark:text-indigo-300"
                >
                  {t.nav.login}
                </button>
              </div>
            )}

            <div className="mt-6 space-y-5">
              {pro.reviews.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {lang === 'hi'
                    ? 'अभी तक कोई समीक्षा नहीं है। पहली समीक्षा लिखें!'
                    : 'No reviews yet. Be the first customer to share feedback.'}
                </p>
              ) : (
                pro.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {rev.customerName}
                      </span>
                      <span className="text-xs text-slate-400 tabular-nums">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-3.5 w-3.5 ${
                            n <= rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-200 dark:text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Send Service Enquiry */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              {t.profile.sendEnquiry}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {lang === 'hi'
                ? `${pro.fullName} को सीधे संदेश भेजें`
                : `Message ${pro.fullName} directly about your requirement.`}
            </p>

            <form onSubmit={handleEnquirySubmit} className="mt-4 space-y-3">
              {/* Honeypot hidden field */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <input
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder={lang === 'hi' ? 'आपका पूरा नाम *' : 'Your Full Name *'}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <input
                type="tel"
                required
                value={senderPhone}
                onChange={(e) => setSenderPhone(e.target.value)}
                placeholder={lang === 'hi' ? 'मोबाइल नंबर *' : 'Mobile Number *'}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <input
                type="email"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder={lang === 'hi' ? 'ईमेल (वैकल्पिक)' : 'Email (optional)'}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <input
                type="text"
                value={enquiryCity}
                onChange={(e) => setEnquiryCity(e.target.value)}
                placeholder={lang === 'hi' ? 'आपका शहर / क्षेत्र' : 'Your City / Locality'}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <textarea
                rows={4}
                required
                value={enquiryMsg}
                onChange={(e) => setEnquiryMsg(e.target.value)}
                placeholder={
                  lang === 'hi'
                    ? 'अपनी आवश्यकता और पसंदीदा समय लिखें...'
                    : 'Describe the work and preferred time...'
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={submittingEnquiry}
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-sm font-semibold text-white hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60"
              >
                {submittingEnquiry
                  ? '...'
                  : t.profile.sendEnquiry}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              {t.profile.reportProfile}
            </h3>
            <form onSubmit={handleReportSubmit} className="mt-4 space-y-3">
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="Incorrect Contact Info">Incorrect Contact Info</option>
                <option value="Fake or Misleading Profile">Fake or Misleading Profile</option>
                <option value="Overcharging / Unprofessional">Overcharging / Unprofessional</option>
                <option value="Other">Other</option>
              </select>
              <textarea
                rows={3}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder={lang === 'hi' ? 'विवरण लिखें...' : 'Provide brief details...'}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
                >
                  {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submittingReport}
                  className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                >
                  {lang === 'hi' ? 'रिपोर्ट भेजें' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
