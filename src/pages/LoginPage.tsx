import React from 'react';
import { ShieldCheck, User, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LoginPage: React.FC = () => {
  const { lang, firebaseUser, dashboard, loginWithGoogle, navigate } = useApp();

  if (firebaseUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            {lang === 'hi' ? 'आपका खाता सक्रिय है' : 'You are Signed In'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {firebaseUser.email}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => navigate('/customer-dashboard')}
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left hover:border-blue-400 dark:border-slate-700"
            >
              <User className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {lang === 'hi' ? 'ग्राहक डैशबोर्ड' : 'Customer Dashboard'}
                </p>
                <p className="text-xs text-slate-500">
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
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left hover:border-blue-400 dark:border-slate-700"
            >
              <Wrench className="h-5 w-5 text-indigo-600" />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {dashboard?.professionalProfile
                    ? lang === 'hi'
                      ? 'प्रोफेशनल डैशबोर्ड'
                      : 'Professional Dashboard'
                    : lang === 'hi'
                      ? 'प्रोफेशनल पंजीकरण'
                      : 'Register as Professional'}
                </p>
                <p className="text-xs text-slate-500">
                  {lang === 'hi' ? 'सेवा प्रोफ़ाइल प्रबंधित करें' : 'Manage service profile'}
                </p>
              </div>
            </button>

            {dashboard?.user.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="sm:col-span-2 flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-left dark:border-indigo-800 dark:bg-indigo-950/40"
              >
                <ShieldCheck className="h-5 w-5 text-indigo-700 dark:text-indigo-300" />
                <div>
                  <p className="text-sm font-bold text-indigo-900 dark:text-indigo-200">
                    {lang === 'hi' ? 'एडमिन डैशबोर्ड खोलें' : 'Open Admin Dashboard'}
                  </p>
                  <p className="text-xs text-indigo-700/80 dark:text-indigo-300/80">
                    {lang === 'hi'
                      ? 'प्रोफेशनल्स, श्रेणियाँ, व्यवसाय व सामग्री प्रबंधन'
                      : 'Approve profiles, manage categories, occupations & content'}
                  </p>
                </div>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 font-display text-lg font-bold text-white">
          OH
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-slate-950 dark:text-white">
          {lang === 'hi' ? 'OURHELPS.COM में साइन इन करें' : 'Sign In to OURHELPS.COM'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {lang === 'hi'
            ? 'पसंदीदा प्रोफेशनल सहेजने, समीक्षा लिखने, या अपनी सेवा प्रोफ़ाइल बनाने के लिए Google से सुरक्षित लॉगिन करें।'
            : 'Use your Google account for instant, secure access as a Customer or Service Professional.'}
        </p>

        <button
          type="button"
          onClick={loginWithGoogle}
          className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3.5 text-sm font-semibold text-white hover:from-blue-700 hover:to-indigo-700 transition-colors"
        >
          <span>{lang === 'hi' ? 'Google के साथ जारी रखें' : 'Continue with Google'}</span>
        </button>

        <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
          {lang === 'hi'
            ? 'कोई अलग पासवर्ड याद रखने की आवश्यकता नहीं है।'
            : 'Protected by Firebase Authentication. No separate password required.'}
        </p>
      </div>
    </div>
  );
};
