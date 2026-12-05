import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, ShieldCheck, User, UserPlus, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LoginPage: React.FC = () => {
  const {
    lang,
    authUser,
    dashboard,
    loginWithCredentials,
    signupWithCredentials,
    navigate,
    showToast,
  } = useApp();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Signup fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [accountType, setAccountType] = useState<'customer' | 'professional'>('customer');
  const [submitting, setSubmitting] = useState(false);

  if (authUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <div className="rounded-3xl border border-stone-200 bg-white p-8 shadow-sm dark:border-stone-800 dark:bg-[#131720]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            {authUser.role.toUpperCase()}
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-stone-950 dark:text-white">
            {lang === 'hi' ? `नमस्ते, ${authUser.name}` : `Welcome back, ${authUser.name}`}
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            {authUser.email} {authUser.phone ? `· ${authUser.phone}` : ''}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => navigate('/customer-dashboard')}
              className="flex items-center gap-3 rounded-2xl border border-stone-200 p-4 text-left hover:border-orange-400 transition-colors dark:border-stone-700"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400">
                <User className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-stone-900 dark:text-white">
                  {lang === 'hi' ? 'ग्राहक डैशबोर्ड' : 'Customer Dashboard'}
                </p>
                <p className="text-xs text-stone-500">
                  {lang === 'hi' ? 'सहेजे गए प्रोफेशनल व पूछताछ' : 'Saved pros & enquiries'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                navigate(
                  dashboard?.professionalProfile
                    ? '/professional-dashboard'
                    : '/register-professional'
                )
              }
              className="flex items-center gap-3 rounded-2xl border border-stone-200 p-4 text-left hover:border-teal-400 transition-colors dark:border-stone-700"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400">
                <Wrench className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-stone-900 dark:text-white">
                  {dashboard?.professionalProfile
                    ? lang === 'hi'
                      ? 'प्रोफेशनल एडमिन पैनल'
                      : 'Provider Admin Panel'
                    : lang === 'hi'
                      ? 'प्रोफेशनल पंजीकरण'
                      : 'Register as Professional'}
                </p>
                <p className="text-xs text-stone-500">
                  {lang === 'hi' ? 'सेवा प्रोफ़ाइल प्रबंधित करें' : 'Manage service profile & leads'}
                </p>
              </div>
            </button>

            {authUser.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="sm:col-span-2 flex items-center gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-left hover:bg-teal-50 dark:border-teal-800 dark:bg-teal-950/40"
              >
                <ShieldCheck className="h-6 w-6 text-teal-700 dark:text-teal-300" />
                <div>
                  <p className="text-sm font-extrabold text-teal-900 dark:text-teal-200">
                    {lang === 'hi' ? 'प्लेटफ़ॉर्म एडमिन कंसोल खोलें' : 'Open Platform Admin Console'}
                  </p>
                  <p className="text-xs text-teal-800/80 dark:text-teal-300/80">
                    {lang === 'hi'
                      ? 'प्रोफेशनल स्वीकृति, श्रेणियाँ, व्यवसाय व उपयोगकर्ता प्रबंधन'
                      : 'Approve service providers, manage taxonomy, users & moderation'}
                  </p>
                </div>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await loginWithCredentials({ identifier, password });
    setSubmitting(false);
    if (!res.ok) {
      showToast(res.error || 'Sign in failed', 'error');
      return;
    }
    if (res.user?.role === 'admin') {
      navigate('/admin');
    } else if (res.user?.role === 'professional') {
      navigate('/professional-dashboard');
    } else {
      navigate('/customer-dashboard');
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await signupWithCredentials({
      name,
      email,
      phone,
      city,
      password,
      accountType,
    });
    setSubmitting(false);
    if (!res.ok) {
      showToast(res.error || 'Could not create account', 'error');
      return;
    }
    if (accountType === 'professional') {
      navigate('/register-professional');
    } else {
      navigate('/customer-dashboard');
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setMode('login');
    setIdentifier(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left Info Column */}
        <div className="lg:col-span-5 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
            <KeyRound className="h-3.5 w-3.5" />
            <span>{lang === 'hi' ? 'सुरक्षित खाता लॉगिन' : 'Secure Account Access'}</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-stone-950 dark:text-white">
            {lang === 'hi'
              ? 'OURHELPS.COM में आपका स्वागत है'
              : 'Welcome to OURHELPS.COM'}
          </h1>
          <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
            {lang === 'hi'
              ? 'ग्राहक के रूप में पसंदीदा प्रोफेशनल्स को सहेजें, समीक्षा लिखें और सेवा पूछताछ ट्रैक करें — या सेवा प्रदाता के रूप में अपना व्यवसाय सूचीबद्ध करें।'
              : 'Sign in as a Customer to save favourites, write reviews, and track service enquiries — or join as a Service Provider to receive direct local leads.'}
          </p>

          {/* Quick Demo Access Box */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]">
            <p className="text-xs font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400">
              {lang === 'hi' ? 'त्वरित परीक्षण लॉगिन (Demo)' : 'Quick Test Accounts'}
            </p>
            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={() => fillDemo('customer@ourhelps.com', 'Customer@123')}
                className="flex w-full items-center justify-between rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 py-2 text-left text-xs hover:border-orange-400 dark:border-stone-700 dark:bg-stone-900"
              >
                <span className="font-bold text-stone-800 dark:text-stone-200">Customer Demo</span>
                <span className="font-mono-num text-stone-500">customer@ourhelps.com</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('rajesh.verma@ourhelps-seed.in', 'Pro@12345')}
                className="flex w-full items-center justify-between rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 py-2 text-left text-xs hover:border-orange-400 dark:border-stone-700 dark:bg-stone-900"
              >
                <span className="font-bold text-stone-800 dark:text-stone-200">Service Provider Demo</span>
                <span className="font-mono-num text-stone-500">rajesh.verma@...</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@ourhelps.com', 'Admin@123')}
                className="flex w-full items-center justify-between rounded-xl border border-teal-200 bg-teal-50/70 px-3 py-2 text-left text-xs hover:border-teal-500 dark:border-teal-800 dark:bg-teal-950/40"
              >
                <span className="font-bold text-teal-800 dark:text-teal-300">Platform Admin</span>
                <span className="font-mono-num text-teal-700 dark:text-teal-400">admin@ourhelps.com</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-7 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm dark:border-stone-800 dark:bg-[#131720]">
          {/* Tabs */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#FAF8F5] p-1.5 dark:bg-stone-900">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`rounded-xl py-2.5 text-sm font-bold transition-colors ${
                mode === 'login'
                  ? 'bg-white text-stone-950 shadow-sm dark:bg-stone-800 dark:text-white'
                  : 'text-stone-500 hover:text-stone-900 dark:text-stone-400'
              }`}
            >
              {lang === 'hi' ? 'साइन इन (Login)' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`rounded-xl py-2.5 text-sm font-bold transition-colors ${
                mode === 'signup'
                  ? 'bg-white text-stone-950 shadow-sm dark:bg-stone-800 dark:text-white'
                  : 'text-stone-500 hover:text-stone-900 dark:text-stone-400'
              }`}
            >
              {lang === 'hi' ? 'नया खाता बनाएं (Sign Up)' : 'Create Account'}
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'ईमेल या मोबाइल नंबर *' : 'Email or Mobile Number *'}
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="name@example.com"
                  className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'पासवर्ड *' : 'Password *'}
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 pr-10 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-3 text-stone-400 hover:text-stone-700"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-orange-600 py-3 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-60 transition-colors"
              >
                {submitting
                  ? '...'
                  : lang === 'hi'
                    ? 'लॉगिन करें'
                    : 'Sign In to Account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="mt-6 space-y-4">
              {/* Role Selection */}
              <div>
                <label className="mb-2 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'खाते का प्रकार चुनें' : 'I want to join as:'}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAccountType('customer')}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                      accountType === 'customer'
                        ? 'border-orange-600 bg-orange-50 text-orange-900 dark:bg-orange-950/40 dark:text-orange-200'
                        : 'border-stone-200 bg-[#FAF8F5] text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300'
                    }`}
                  >
                    <User className="h-4 w-4 shrink-0" />
                    <div>
                      <p className="text-xs font-extrabold">
                        {lang === 'hi' ? 'ग्राहक (Customer)' : 'Customer'}
                      </p>
                      <p className="text-[11px] opacity-80">
                        {lang === 'hi' ? 'सेवाएं खोजें' : 'Find & hire pros'}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountType('professional')}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                      accountType === 'professional'
                        ? 'border-teal-600 bg-teal-50 text-teal-900 dark:bg-teal-950/40 dark:text-teal-200'
                        : 'border-stone-200 bg-[#FAF8F5] text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300'
                    }`}
                  >
                    <Wrench className="h-4 w-4 shrink-0" />
                    <div>
                      <p className="text-xs font-extrabold">
                        {lang === 'hi' ? 'सेवा प्रदाता' : 'Service Provider'}
                      </p>
                      <p className="text-[11px] opacity-80">
                        {lang === 'hi' ? 'प्रोफ़ाइल सूचीबद्ध करें' : 'List your business'}
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                    {lang === 'hi' ? 'पूरा नाम *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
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
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                    {lang === 'hi' ? 'शहर' : 'City'}
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Delhi, Mumbai"
                    className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                  {lang === 'hi' ? 'पासवर्ड बनाएं (कम से कम 6 अक्षर) *' : 'Create Password (min 6 characters) *'}
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3.5 pr-10 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-3 text-stone-400 hover:text-stone-700"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-60 transition-colors"
              >
                <UserPlus className="h-4 w-4" />
                <span>
                  {submitting
                    ? '...'
                    : accountType === 'professional'
                      ? lang === 'hi'
                        ? 'खाता बनाएं और प्रोफ़ाइल भरें'
                        : 'Create Account & Continue to Service Form'
                      : lang === 'hi'
                        ? 'ग्राहक खाता बनाएं'
                        : 'Create Customer Account'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
