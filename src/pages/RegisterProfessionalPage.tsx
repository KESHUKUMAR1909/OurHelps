import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const RegisterProfessionalPage: React.FC = () => {
  const {
    lang,
    bootstrap,
    firebaseUser,
    loginWithGoogle,
    getIdToken,
    refreshDashboard,
    refreshBootstrap,
    navigate,
    showToast,
  } = useApp();

  const [loadingExisting, setLoadingExisting] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [fullName, setFullName] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [categoryId, setCategoryId] = useState<number>(0);
  const [occupationId, setOccupationId] = useState<number>(0);
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [experienceYears, setExperienceYears] = useState(2);
  const [skills, setSkills] = useState('');
  const [qualification, setQualification] = useState('');
  const [serviceDescription, setServiceDescription] = useState('');
  const [expectedCharges, setExpectedCharges] = useState('');
  const [workingHours, setWorkingHours] = useState('9:00 AM – 7:00 PM');
  const [existingStatus, setExistingStatus] = useState<string | null>(null);

  useEffect(() => {
    if (bootstrap?.categories.length && categoryId === 0) {
      setCategoryId(bootstrap.categories[0].id);
    }
  }, [bootstrap, categoryId]);

  const filteredOccupations = useMemo(() => {
    return (bootstrap?.occupations || []).filter((o) => o.categoryId === categoryId);
  }, [bootstrap, categoryId]);

  useEffect(() => {
    if (
      filteredOccupations.length > 0 &&
      !filteredOccupations.some((o) => o.id === occupationId)
    ) {
      setOccupationId(filteredOccupations[0].id);
    }
  }, [filteredOccupations, occupationId]);

  useEffect(() => {
    if (!firebaseUser) return;
    setEmail((prev) => prev || firebaseUser.email || '');
    setFullName((prev) => prev || firebaseUser.displayName || '');

    let active = true;
    setLoadingExisting(true);
    getIdToken()
      .then((token) =>
        token
          ? fetch('/api/professional/me', {
              headers: { Authorization: `Bearer ${token}` },
            })
          : null
      )
      .then((res) => (res && res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.profile) return;
        const p = data.profile;
        setFullName(p.fullName);
        setPhotoUrl(p.photoUrl || '');
        setCategoryId(p.categoryId);
        setOccupationId(p.occupationId);
        setMobile(p.mobile);
        setWhatsapp(p.whatsapp);
        setEmail(p.email);
        setCity(p.city);
        setLocality(p.locality || '');
        setFullAddress(p.fullAddress);
        setPinCode(p.pinCode);
        setExperienceYears(p.experienceYears);
        setSkills(p.skills);
        setQualification(p.qualification || '');
        setServiceDescription(p.serviceDescription);
        setExpectedCharges(p.expectedCharges);
        setWorkingHours(p.workingHours);
        setExistingStatus(p.status);
      })
      .finally(() => {
        if (active) setLoadingExisting(false);
      });

    return () => {
      active = false;
    };
  }, [firebaseUser, getIdToken]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSide = 320;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setPhotoUrl(canvas.toDataURL('image/jpeg', 0.82));
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getIdToken();
    if (!token) {
      showToast('Please sign in first', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/professionals/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName,
          photoUrl,
          categoryId,
          occupationId,
          mobile,
          whatsapp: whatsapp || mobile,
          email,
          city,
          locality,
          fullAddress,
          pinCode,
          experienceYears,
          skills,
          qualification,
          serviceDescription,
          expectedCharges,
          workingHours,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Registration failed', 'error');
      } else {
        await refreshDashboard();
        await refreshBootstrap();
        showToast(
          lang === 'hi'
            ? 'प्रोफेशनल प्रोफ़ाइल सफलतापूर्वक सहेजी गई! एडमिन स्वीकृति के बाद लाइव होगी।'
            : 'Professional profile saved! It will appear publicly once approved by Admin.'
        );
        navigate('/professional-dashboard');
      }
    } catch {
      showToast('Could not submit registration', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            {lang === 'hi'
              ? 'प्रोफेशनल के रूप में पंजीकरण करें'
              : 'Register as a Professional on OURHELPS.COM'}
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            {lang === 'hi'
              ? 'अपनी सत्यापित सेवा प्रोफ़ाइल बनाने और ग्राहकों से सीधे पूछताछ प्राप्त करने के लिए पहले Google से साइन इन करें।'
              : 'Sign in securely with Google to create and manage your verified service provider profile.'}
          </p>
          <button
            type="button"
            onClick={loginWithGoogle}
            className="mt-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:from-blue-700 hover:to-indigo-700"
          >
            {lang === 'hi' ? 'Google से लॉगिन करें' : 'Continue with Google'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
          {existingStatus
            ? lang === 'hi'
              ? 'अपनी प्रोफेशनल प्रोफ़ाइल संपादित करें'
              : 'Manage Your Professional Profile'
            : lang === 'hi'
              ? 'प्रोफेशनल पंजीकरण पोर्टल'
              : 'Professional Registration Portal'}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {lang === 'hi'
            ? 'सभी विवरण सही भरें। एडमिन सत्यापन के बाद आपकी प्रोफ़ाइल सत्यापित बैज के साथ दिखेगी।'
            : 'Complete your service details below. Profiles undergo admin verification before receiving a verified badge.'}
        </p>
      </div>

      {existingStatus && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            {lang === 'hi' ? 'वर्तमान स्थिति:' : 'Current Profile Status:'}{' '}
            <strong className="uppercase">{existingStatus}</strong>
          </span>
        </div>
      )}

      {loadingExisting ? (
        <div className="mt-8 h-96 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900"
        >
          {/* Profile Photo */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="h-20 w-20 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800 shrink-0 flex items-center justify-center">
              {photoUrl ? (
                <img src={photoUrl} alt="Profile preview" className="h-full w-full object-cover" />
              ) : (
                <Upload className="h-6 w-6 text-slate-400" />
              )}
            </div>
            <div className="flex-1 space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'प्रोफ़ाइल फ़ोटो अपलोड करें (या URL दें)' : 'Profile Photo (Upload or Image URL)'}
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <span>{lang === 'hi' ? 'फ़ोटो चुनें' : 'Choose Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                <input
                  type="url"
                  value={photoUrl.startsWith('data:') ? '' : photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://..."
                  className="h-9 flex-1 min-w-[180px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'पूरा नाम *' : 'Full Name *'}
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'ईमेल पता *' : 'Email Address *'}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'सेवा श्रेणी *' : 'Service Category *'}
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {bootstrap?.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}. {lang === 'hi' ? c.nameHi : c.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'व्यवसाय (Occupation) *' : 'Occupation *'}
              </label>
              <select
                value={occupationId}
                onChange={(e) => setOccupationId(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {filteredOccupations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {lang === 'hi' ? `${o.nameHi} (${o.nameEn})` : `${o.nameEn} (${o.nameHi})`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'मोबाइल नंबर *' : 'Mobile Number *'}
              </label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'व्हाट्सएप नंबर *' : 'WhatsApp Number *'}
              </label>
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="9198XXXXXXXX"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'शहर *' : 'City *'}
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Delhi, Mumbai, Jaipur"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'क्षेत्र / मोहल्ला' : 'Area / Locality'}
              </label>
              <input
                type="text"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="e.g. Lajpat Nagar, Indiranagar"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'पूरा पता *' : 'Full Address *'}
              </label>
              <input
                type="text"
                required
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'पिन कोड (6 अंक) *' : 'PIN Code (6 digits) *'}
              </label>
              <input
                type="text"
                required
                pattern="\d{6}"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                placeholder="110001"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'अनुभव (वर्षों में) *' : 'Experience (Years) *'}
              </label>
              <input
                type="number"
                min={0}
                max={60}
                required
                value={experienceYears}
                onChange={(e) => setExperienceYears(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'प्रमुख कौशल *' : 'Skills *'}
              </label>
              <input
                type="text"
                required
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. House Wiring, Inverter Setup, MCB Repair"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'योग्यता / प्रमाणपत्र' : 'Qualification'}
              </label>
              <input
                type="text"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                placeholder="e.g. ITI Certified / B.Ed. / MBBS"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'अनुमानित शुल्क *' : 'Expected Charges *'}
              </label>
              <input
                type="text"
                required
                value={expectedCharges}
                onChange={(e) => setExpectedCharges(e.target.value)}
                placeholder="e.g. ₹300 visit / ₹500 per hour"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'कार्य समय *' : 'Working Hours *'}
              </label>
              <input
                type="text"
                required
                value={workingHours}
                onChange={(e) => setWorkingHours(e.target.value)}
                placeholder="e.g. 8:00 AM – 8:00 PM"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'hi' ? 'सेवा विवरण *' : 'Service Description *'}
              </label>
              <textarea
                rows={4}
                required
                value={serviceDescription}
                onChange={(e) => setServiceDescription(e.target.value)}
                placeholder={
                  lang === 'hi'
                    ? 'अपनी सेवाओं, अनुभव और सेवा क्षेत्रों का विस्तार से वर्णन करें...'
                    : 'Describe your services, specializations, and areas covered...'
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60"
            >
              {submitting
                ? '...'
                : existingStatus
                  ? lang === 'hi'
                    ? 'प्रोफ़ाइल अपडेट करें'
                    : 'Save Profile Changes'
                  : lang === 'hi'
                    ? 'पंजीकरण सबमिट करें'
                    : 'Submit Professional Registration'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
