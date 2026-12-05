import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Upload,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const RegisterProfessionalPage: React.FC = () => {
  const {
    lang,
    bootstrap,
    authUser,
    getIdToken,
    setSessionToken,
    refreshDashboard,
    refreshBootstrap,
    navigate,
    showToast,
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Identity & Account
  const [fullName, setFullName] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Step 2: Category & Expertise
  const [categoryId, setCategoryId] = useState<number>(0);
  const [occupationId, setOccupationId] = useState<number>(0);
  const [experienceYears, setExperienceYears] = useState(2);
  const [skills, setSkills] = useState('');
  const [qualification, setQualification] = useState('');
  const [serviceModes, setServiceModes] = useState('Home Visit / On-Site');
  const [languagesSpoken, setLanguagesSpoken] = useState('Hindi, English');

  // Step 3: Location, Charges & Description
  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [expectedCharges, setExpectedCharges] = useState('');
  const [workingHours, setWorkingHours] = useState('9:00 AM – 7:00 PM');
  const [serviceDescription, setServiceDescription] = useState('');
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
    if (!authUser) return;
    setEmail((prev) => prev || authUser.email || '');
    setFullName((prev) => prev || authUser.name || '');
    setMobile((prev) => prev || authUser.phone || '');
    setCity((prev) => prev || authUser.city || '');

    let active = true;
    setLoadingExisting(true);
    getIdToken()
      .then((token) =>
        fetch('/api/professional/me', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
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
        setServiceModes(p.serviceModes || 'Home Visit / On-Site');
        setLanguagesSpoken(p.languagesSpoken || 'Hindi, English');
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
  }, [authUser, getIdToken]);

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

  const validateStep1 = () => {
    if (fullName.trim().length < 2) {
      showToast(lang === 'hi' ? 'कृपया पूरा नाम भरें' : 'Please enter your full name', 'error');
      return false;
    }
    if (mobile.trim().length < 7) {
      showToast(lang === 'hi' ? 'कृपया सही मोबाइल नंबर भरें' : 'Please enter a valid mobile number', 'error');
      return false;
    }
    if (!email.trim().includes('@')) {
      showToast(lang === 'hi' ? 'कृपया सही ईमेल पता भरें' : 'Please enter a valid email address', 'error');
      return false;
    }
    if (!authUser && password.length < 6) {
      showToast(
        lang === 'hi'
          ? 'खाता बनाने के लिए कम से कम 6 अक्षरों का पासवर्ड चुनें'
          : 'Please create a password (at least 6 characters)',
        'error'
      );
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!categoryId || !occupationId) {
      showToast(lang === 'hi' ? 'कृपया श्रेणी और व्यवसाय चुनें' : 'Please select a category and occupation', 'error');
      return false;
    }
    if (skills.trim().length < 2) {
      showToast(lang === 'hi' ? 'कृपया अपने प्रमुख कौशल लिखें' : 'Please list your key skills', 'error');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pinCode.trim())) {
      showToast(lang === 'hi' ? 'पिन कोड 6 अंकों का होना चाहिए' : 'PIN Code must be 6 digits', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/professionals/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          fullName,
          photoUrl,
          categoryId,
          occupationId,
          mobile,
          whatsapp: whatsapp || mobile,
          email,
          ...(!authUser ? { password } : {}),
          city,
          locality,
          fullAddress,
          pinCode,
          experienceYears,
          skills,
          qualification,
          serviceModes,
          languagesSpoken,
          serviceDescription,
          expectedCharges,
          workingHours,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Registration failed', 'error');
      } else {
        if (data.token) {
          await setSessionToken(data.token, data.user);
        } else {
          await refreshDashboard();
        }
        await refreshBootstrap();
        showToast(
          lang === 'hi'
            ? 'प्रोफेशनल प्रोफ़ाइल सहेजी गई! एडमिन स्वीकृति के बाद लाइव होगी।'
            : 'Registration submitted! Your profile will go live after Admin approval.'
        );
        navigate('/professional-dashboard');
      }
    } catch {
      showToast('Could not submit registration', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCat = bootstrap?.categories.find((c) => c.id === categoryId);
  const selectedOcc = bootstrap?.occupations.find((o) => o.id === occupationId);

  const steps = [
    {
      num: 1 as const,
      title: lang === 'hi' ? 'व्यक्तिगत एवं खाता विवरण' : 'Identity & Contact',
      icon: <User className="h-4 w-4" />,
    },
    {
      num: 2 as const,
      title: lang === 'hi' ? 'सेवा और विशेषज्ञता' : 'Service & Skills',
      icon: <Briefcase className="h-4 w-4" />,
    },
    {
      num: 3 as const,
      title: lang === 'hi' ? 'स्थान, शुल्क और समीक्षा' : 'Location & Pricing',
      icon: <MapPin className="h-4 w-4" />,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'प्रोफेशनल ऑनबोर्डिंग पोर्टल' : 'SERVICE PROVIDER ONBOARDING'}
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-stone-950 dark:text-white">
            {existingStatus
              ? lang === 'hi'
                ? 'अपनी प्रोफेशनल प्रोफ़ाइल संपादित करें'
                : 'Edit Your Service Profile'
              : lang === 'hi'
                ? 'OURHELPS.COM पर सेवा प्रदाता के रूप में जुड़ें'
                : 'Register Your Service on OURHELPS.COM'}
          </h1>
          <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-400">
            {lang === 'hi'
              ? '3 आसान चरणों में अपनी प्रोफ़ाइल सबमिट करें। एडमिन सत्यापन के बाद ग्राहक आपसे सीधे संपर्क कर सकेंगे।'
              : 'Complete 3 quick steps to list your service. Once approved by Admin, local customers can call, WhatsApp, and send enquiries directly.'}
          </p>
        </div>

        {!authUser && (
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="text-xs font-bold text-orange-700 hover:underline dark:text-orange-400 whitespace-nowrap"
          >
            {lang === 'hi' ? 'पहले से खाता है? लॉगिन करें' : 'Already registered? Sign In →'}
          </button>
        )}
      </div>

      {existingStatus && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            {lang === 'hi' ? 'वर्तमान स्थिति:' : 'Current Profile Status:'}{' '}
            <strong className="uppercase">{existingStatus}</strong>
          </span>
        </div>
      )}

      {/* Stepper */}
      <div className="mt-7 grid grid-cols-3 gap-2 sm:gap-4">
        {steps.map((s) => {
          const isCurrent = step === s.num;
          const isDone = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num < step) setStep(s.num);
              }}
              className={`flex items-center gap-2.5 rounded-2xl border p-3 sm:p-4 text-left transition-colors ${
                isCurrent
                  ? 'border-orange-600 bg-white shadow-sm dark:border-orange-500 dark:bg-[#131720]'
                  : isDone
                    ? 'border-teal-300 bg-teal-50/50 dark:border-teal-800 dark:bg-teal-950/30'
                    : 'border-stone-200 bg-white/60 opacity-75 dark:border-stone-800 dark:bg-[#131720]'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${
                  isCurrent
                    ? 'bg-orange-600 text-white'
                    : isDone
                      ? 'bg-teal-600 text-white'
                      : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
                }`}
              >
                {isDone ? <CheckCircle2 className="h-4 w-4" /> : s.num}
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  Step {s.num}
                </p>
                <p className="truncate text-xs sm:text-sm font-bold text-stone-900 dark:text-white">
                  {s.title}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {loadingExisting ? (
        <div className="mt-6 h-96 animate-pulse rounded-3xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-[#131720]" />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm dark:border-stone-800 dark:bg-[#131720]"
        >
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center border-b border-stone-100 pb-6 dark:border-stone-800">
                <div className="h-20 w-20 overflow-hidden rounded-2xl border border-stone-200 bg-[#FAF8F5] dark:border-stone-700 dark:bg-stone-800 shrink-0 flex items-center justify-center">
                  {photoUrl ? (
                    <img src={photoUrl} alt="Profile preview" className="h-full w-full object-cover" />
                  ) : (
                    <Upload className="h-6 w-6 text-stone-400" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300">
                    {lang === 'hi' ? 'प्रोफ़ाइल फ़ोटो अपलोड करें (या URL दें)' : 'Profile Photo (Upload or Image URL)'}
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="cursor-pointer rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 py-2 text-xs font-bold text-stone-800 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200">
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
                      className="h-9 flex-1 min-w-[180px] rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-xs text-stone-900 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    {lang === 'hi' ? 'पूरा नाम / व्यवसाय का नाम *' : 'Full Name / Business Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rajesh Kumar Verma"
                    className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    {lang === 'hi' ? 'ईमेल पता *' : 'Email Address *'}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    {lang === 'hi' ? 'मोबाइल नंबर *' : 'Mobile Number *'}
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    {lang === 'hi' ? 'व्हाट्सएप नंबर *' : 'WhatsApp Number *'}
                  </label>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="9198XXXXXXXX (defaults to mobile)"
                    className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                </div>

                {!authUser && (
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                      {lang === 'hi'
                        ? 'डैशबोर्ड लॉगिन के लिए पासवर्ड बनाएं (कम से कम 6 अक्षर) *'
                        : 'Create Account Password (to manage your provider dashboard) *'}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'सेवा श्रेणी *' : 'Service Category *'}
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                >
                  {bootstrap?.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code}. {lang === 'hi' ? c.nameHi : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'व्यवसाय (Occupation) *' : 'Occupation *'}
                </label>
                <select
                  value={occupationId}
                  onChange={(e) => setOccupationId(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                >
                  {filteredOccupations.map((o) => (
                    <option key={o.id} value={o.id}>
                      {lang === 'hi' ? `${o.nameHi} (${o.nameEn})` : `${o.nameEn} (${o.nameHi})`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'अनुभव (वर्षों में) *' : 'Experience (Years) *'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  required
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'योग्यता / प्रमाणपत्र' : 'Qualification / Certification'}
                </label>
                <input
                  type="text"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  placeholder="e.g. ITI Certified / B.Ed. / MBBS"
                  className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'सेवा का तरीका' : 'Service Mode'}
                </label>
                <select
                  value={serviceModes}
                  onChange={(e) => setServiceModes(e.target.value)}
                  className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                >
                  <option value="Home Visit / On-Site">Home Visit / On-Site</option>
                  <option value="Shop / Clinic / Office">Shop / Clinic / Office</option>
                  <option value="Online / Remote">Online / Remote</option>
                  <option value="Home Visit & Online">Home Visit & Online</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'बोली जाने वाली भाषाएं' : 'Languages Spoken'}
                </label>
                <input
                  type="text"
                  value={languagesSpoken}
                  onChange={(e) => setLanguagesSpoken(e.target.value)}
                  placeholder="e.g. Hindi, English, Marathi"
                  className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'प्रमुख कौशल (कॉमा से अलग करें) *' : 'Key Skills (comma separated) *'}
                </label>
                <input
                  type="text"
                  required
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g. House Wiring, Inverter Setup, MCB Repair"
                  className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                />
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    {lang === 'hi' ? 'शहर *' : 'City *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Delhi, Mumbai, Jaipur"
                    className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    {lang === 'hi' ? 'क्षेत्र / मोहल्ला' : 'Area / Locality'}
                  </label>
                  <input
                    type="text"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="e.g. Lajpat Nagar, Indiranagar"
                    className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    {lang === 'hi' ? 'पूरा पता *' : 'Full Address *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullAddress}
                    onChange={(e) => setFullAddress(e.target.value)}
                    placeholder="Shop/House No., Street, Landmark"
                    className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    {lang === 'hi' ? 'पिन कोड (6 अंक) *' : 'PIN Code (6 digits) *'}
                  </label>
                  <input
                    type="text"
                    required
                    pattern="\d{6}"
                    maxLength={6}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="110001"
                    className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    {lang === 'hi' ? 'अनुमानित शुल्क *' : 'Expected Charges *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={expectedCharges}
                    onChange={(e) => setExpectedCharges(e.target.value)}
                    placeholder="e.g. ₹300 visit / ₹500 per hour"
                    className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    {lang === 'hi' ? 'कार्य समय *' : 'Working Hours *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={workingHours}
                    onChange={(e) => setWorkingHours(e.target.value)}
                    placeholder="e.g. 8:00 AM – 8:00 PM (Mon–Sun)"
                    className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    {lang === 'hi' ? 'सेवा विवरण *' : 'Detailed Service Description *'}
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
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF8F5] p-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                </div>
              </div>

              {/* Summary Preview */}
              <div className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-4 text-xs dark:border-stone-800 dark:bg-stone-900">
                <p className="font-extrabold uppercase tracking-wider text-stone-500">
                  {lang === 'hi' ? 'आवेदन सारांश' : 'Application Summary'}
                </p>
                <p className="mt-1.5 font-bold text-stone-900 dark:text-white">
                  {fullName || '—'} ·{' '}
                  {selectedOcc ? (lang === 'hi' ? selectedOcc.nameHi : selectedOcc.nameEn) : '—'} (
                  {selectedCat ? (lang === 'hi' ? selectedCat.nameHi : selectedCat.nameEn) : '—'})
                </p>
                <p className="mt-0.5 text-stone-600 dark:text-stone-400">
                  {mobile} · {email} · {experienceYears} yrs exp
                </p>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="mt-8 flex items-center justify-between border-t border-stone-100 pt-5 dark:border-stone-800">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-bold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{lang === 'hi' ? 'पिछला' : 'Back'}</span>
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-6 py-3 text-sm font-bold text-white hover:bg-stone-800 dark:bg-orange-600 dark:hover:bg-orange-700"
              >
                <span>{lang === 'hi' ? 'अगला चरण' : 'Continue'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-3 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {submitting
                    ? '...'
                    : existingStatus
                      ? lang === 'hi'
                        ? 'प्रोफ़ाइल अपडेट करें'
                        : 'Save Profile Changes'
                      : lang === 'hi'
                        ? 'पंजीकरण सबमिट करें'
                        : 'Submit for Admin Approval'}
                </span>
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
};
