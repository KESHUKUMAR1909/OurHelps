import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Megaphone,
  Phone,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AdMedia } from '../components/AdMedia';

export const AdvertiseBusinessPage: React.FC = () => {
  const { lang, navigate, showToast, authUser } = useApp();

  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState(authUser?.name || '');
  const [phone, setPhone] = useState(authUser?.phone || '');
  const [email, setEmail] = useState(authUser?.email || '');
  const [city, setCity] = useState(authUser?.city || 'Delhi');
  const [adTitleEn, setAdTitleEn] = useState('');
  const [adTitleHi, setAdTitleHi] = useState('');
  const [adSubtitleEn, setAdSubtitleEn] = useState('');
  const [adSubtitleHi, setAdSubtitleHi] = useState('');
  const [targetUrl, setTargetUrl] = useState('/find');
  const [placement, setPlacement] = useState('popup_banner');
  const [preferredPriority, setPreferredPriority] = useState('1');
  const [durationPlan, setDurationPlan] = useState('15 Days');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/ad-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName,
          contactName,
          phone,
          email,
          city,
          adTitleEn,
          adTitleHi,
          adSubtitleEn,
          adSubtitleHi,
          targetUrl,
          placement,
          preferredPriority: Number(preferredPriority) || 3,
          durationPlan,
          imageUrl: imageUrl.trim(),
          videoUrl: videoUrl.trim(),
          notes,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || 'Could not submit advertisement request.', 'error');
        return;
      }
      setSubmittedId(data.id || 1);
      showToast(
        lang === 'hi'
          ? 'आपका विज्ञापन अनुरोध सफलतापूर्वक भेज दिया गया!'
          : 'Business advertisement request submitted successfully!'
      );
    } catch {
      showToast('Network error while submitting request. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedId(null);
    setBusinessName('');
    setAdTitleEn('');
    setAdTitleHi('');
    setAdSubtitleEn('');
    setAdSubtitleHi('');
    setImageUrl('');
    setVideoUrl('');
    setNotes('');
  };

  const previewTitle =
    (lang === 'hi' ? adTitleHi || adTitleEn : adTitleEn) ||
    (lang === 'hi' ? 'आपके व्यापार का विज्ञापन शीर्षक यहाँ दिखेगा' : 'Your Business Headline Will Appear Here');
  const previewSub =
    (lang === 'hi' ? adSubtitleHi || adSubtitleEn : adSubtitleEn) ||
    (lang === 'hi'
      ? 'ऑफ़र, छूट और संपर्क विवरण के साथ स्थानीय ग्राहकों तक सीधे पहुँचें।'
      : 'Highlight special offers, festive discounts, and services directly to local customers.');

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="rounded-3xl border border-amber-200 bg-gradient-to-r from-amber-50 via-white to-orange-50 p-7 sm:p-10 dark:border-amber-900/50 dark:from-[#161B26] dark:via-[#131720] dark:to-[#1B1814]">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
          <Megaphone className="h-3.5 w-3.5" />
          <span>{lang === 'hi' ? 'व्यापार प्रचार सेवा' : 'PROMOTE ON OURHELPS.COM'}</span>
        </div>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-stone-950 sm:text-4xl dark:text-white">
          {lang === 'hi'
            ? 'अपने व्यापार का विज्ञापन OURHELPS पर दें'
            : 'Get Your Business Advertised'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base dark:text-stone-300">
          {lang === 'hi'
            ? 'अपने व्यवसाय को हमारे प्राथमिकता पॉपअप, होमपेज बैनर और वीडियो विज्ञापन स्लॉट में प्रदर्शित करें। एक बार एडमिन स्वीकृति के बाद आपका विज्ञापन तुरंत लाइव हो जाएगा।'
            : 'Showcase your brand, shop, or service across our priority homepage popup, promotional banners, and video ad slots across India.'}
        </p>
      </div>

      {submittedId !== null ? (
        <div className="mx-auto mt-10 max-w-2xl rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm dark:border-emerald-900/60 dark:bg-[#131720]">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600 dark:text-emerald-400" />
          <h2 className="mt-4 font-display text-2xl font-extrabold text-stone-950 dark:text-white">
            {lang === 'hi' ? 'विज्ञापन अनुरोध प्राप्त हुआ!' : 'Advertisement Request Received!'}
          </h2>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">
            {lang === 'hi'
              ? `आपका अनुरोध (#${submittedId}) एडमिन समीक्षा के लिए भेज दिया गया है। स्वीकृति के तुरंत बाद आपका बैनर/वीडियो विज्ञापन लाइव हो जाएगा।`
              : `Your campaign request (#${submittedId}) for "${businessName}" is pending Admin approval. Once approved, it will automatically go live in our priority rotation.`}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
            >
              {lang === 'hi' ? 'एक और विज्ञापन भेजें' : 'Submit Another Ad'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="rounded-xl border border-stone-200 px-5 py-2.5 text-sm font-bold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              {lang === 'hi' ? 'होमपेज पर जाएं' : 'Back to Home'}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Submission Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 space-y-5 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm dark:border-stone-800 dark:bg-[#131720]"
          >
            <h2 className="font-display text-xl font-extrabold text-stone-950 dark:text-white">
              {lang === 'hi' ? 'विज्ञापन विवरण भरें' : 'Campaign & Business Details'}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'व्यापार / कंपनी का नाम *' : 'Business / Shop Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Sharma Electricals & Solar"
                  className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'संपर्क व्यक्ति *' : 'Contact Person Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Full Name"
                  className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'मोबाइल / व्हाट्सएप नंबर *' : 'Mobile / WhatsApp Number *'}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'शहर *' : 'City *'}
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Ghaziabad / Delhi"
                  className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'ईमेल (वैकल्पिक)' : 'Email Address (Optional)'}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="business@example.com"
                  className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                />
              </div>
            </div>

            <div className="border-t border-stone-100 pt-4 dark:border-stone-800">
              <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                {lang === 'hi' ? 'विज्ञापन सामग्री (बैनर / पॉपअप)' : 'Ad Creative & Placement'}
              </h3>

              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    Ad Headline (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={adTitleEn}
                    onChange={(e) => setAdTitleEn(e.target.value)}
                    placeholder="e.g. Flat 20% Off on AC Service!"
                    className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    विज्ञापन शीर्षक (हिंदी - Optional)
                  </label>
                  <input
                    type="text"
                    value={adTitleHi}
                    onChange={(e) => setAdTitleHi(e.target.value)}
                    placeholder="उदा. एसी सर्विस पर 20% छूट!"
                    className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    {lang === 'hi' ? 'विज्ञापन विवरण / ऑफ़र (English) *' : 'Ad Description / Offer Details *'}
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={adSubtitleEn}
                    onChange={(e) => setAdSubtitleEn(e.target.value)}
                    placeholder="Describe your offer, location, or why customers should click..."
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF8F5] p-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    विज्ञापन विवरण (हिंदी - Optional)
                  </label>
                  <input
                    type="text"
                    value={adSubtitleHi}
                    onChange={(e) => setAdSubtitleHi(e.target.value)}
                    placeholder="हिंदी में विवरण लिखें (वैकल्पिक)"
                    className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    Website / Redirect URL
                  </label>
                  <input
                    type="text"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://yourwebsite.com or /find"
                    className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    Ad Placement
                  </label>
                  <select
                    value={placement}
                    onChange={(e) => setPlacement(e.target.value)}
                    className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  >
                    <option value="popup_banner">Priority Popup & Banner</option>
                    <option value="homepage_banner">Homepage Banner</option>
                    <option value="directory_spotlight">Directory Spotlight</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    Preferred Priority (1 = Highest, 1–10)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={preferredPriority}
                    onChange={(e) => setPreferredPriority(e.target.value)}
                    className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    Campaign Duration
                  </label>
                  <select
                    value={durationPlan}
                    onChange={(e) => setDurationPlan(e.target.value)}
                    className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  >
                    <option value="7 Days">7 Days</option>
                    <option value="15 Days">15 Days</option>
                    <option value="30 Days">30 Days</option>
                    <option value="90 Days">90 Days</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-stone-700 dark:text-stone-300">
                    <ImageIcon className="h-3.5 w-3.5 text-orange-600" />
                    <span>Optional Banner Image URL</span>
                  </label>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... (banner photo)"
                    className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                </div>

                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-stone-700 dark:text-stone-300">
                    <Film className="h-3.5 w-3.5 text-purple-600" />
                    <span>Optional Video URL (MP4 / YouTube)</span>
                  </label>
                  <input
                    type="text"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://.../ad.mp4 or YouTube URL"
                    className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="flex h-10 cursor-pointer items-center justify-between rounded-xl border border-dashed border-stone-300 bg-[#FAF8F5] px-3.5 text-xs font-semibold text-stone-600 hover:border-orange-400 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-300">
                    <span className="truncate">
                      {videoUrl.startsWith('data:video/')
                        ? 'Promo video file attached (ready to preview)'
                        : 'Or Upload Short Promo Video File (MP4/WebM <= 3 MB)'}
                    </span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/ogg"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (file.size > 3 * 1024 * 1024) {
                          showToast('Video file must be under 3 MB (or paste a video URL)', 'error');
                          return;
                        }
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setVideoUrl(reader.result);
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    Additional Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Target cities, categories, or special timing instructions"
                    className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-orange-700 disabled:opacity-60 transition-colors"
            >
              <Megaphone className="h-4 w-4" />
              <span>
                {submitting
                  ? lang === 'hi'
                    ? 'भेजा जा रहा है...'
                    : 'Submitting Request...'
                  : lang === 'hi'
                    ? 'विज्ञापन अनुरोध सबमिट करें'
                    : 'Submit Business Advertisement'}
              </span>
            </button>
          </form>

          {/* Right Column: Live Popup Preview + Helpline */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-[#131720]">
              <p className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {lang === 'hi' ? 'लाइव पॉपअप पूर्वावलोकन' : 'Live Popup Ad Preview'}
              </p>

              <div className="mt-3 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-md dark:border-stone-800 dark:bg-[#0B0E14]">
                {videoUrl.trim() || imageUrl.trim() ? (
                  <AdMedia
                    videoUrl={videoUrl}
                    imageUrl={imageUrl}
                    title={previewTitle}
                    className="h-44 w-full"
                  />
                ) : (
                  <div className="bg-gradient-to-r from-orange-600 via-amber-500 to-teal-700 px-5 py-5 text-white">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-100">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Priority #{preferredPriority || 1} · OURHELPS Featured</span>
                    </div>
                  </div>
                )}

                <div className="p-5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-700 dark:bg-orange-950/60 dark:text-orange-300">
                    Sponsored #{preferredPriority || 1} · {durationPlan}
                  </span>
                  <h3 className="mt-2.5 font-display text-lg font-extrabold text-stone-950 dark:text-white">
                    {previewTitle}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                    {previewSub}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white">
                    <span>{lang === 'hi' ? 'विस्तार से देखें' : 'Explore Now'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-teal-200 bg-teal-50/80 p-5 dark:border-teal-900/60 dark:bg-teal-950/30">
              <h3 className="font-display text-base font-extrabold text-stone-900 dark:text-white">
                {lang === 'hi' ? 'कस्टम एड पैकेज के लिए बात करें' : 'Need Help Designing Your Ad?'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                {lang === 'hi'
                  ? 'प्रायोरिटी पोज़िशन (1–10) और वीडियो प्रमोशन पैकेज के लिए हमारी टीम से सीधे बात करें।'
                  : 'Call our advertising desk for priority 1–10 slot booking, video banners, or city-targeted campaigns.'}
              </p>
              <a
                href="tel:+918588040728"
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-teal-800 transition-colors"
              >
                <Phone className="h-4 w-4 text-emerald-200" />
                <span>Call us now: 8588040728</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
