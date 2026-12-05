import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { lang, navigate } = useApp();
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
        {lang === 'hi' ? 'OURHELPS.COM के बारे में' : 'About OURHELPS.COM'}
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
        {lang === 'hi'
          ? 'OURHELPS.COM – हर काम के लिए, हर प्रोफेशनल एक जगह! हमारा उद्देश्य भारत के हर परिवार और व्यवसाय को विश्वसनीय कारीगरों, तकनीशियनों, शिक्षकों, डॉक्टरों और सलाहकारों से सीधे जोड़ना है।'
          : 'OURHELPS.COM is India’s all-in-one discovery platform connecting households, students, patients, and businesses directly with verified professionals, skilled technicians, freelancers, and local helpers.'}
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
            {lang === 'hi' ? 'द्विभाषी और सरल खोज' : 'Bilingual English & Hindi Access'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {lang === 'hi'
              ? 'ग्राहक अंग्रेजी या हिंदी (जैसे Electrician या बिजली मिस्त्री) दोनों भाषाओं में अपने शहर या पिन कोड के अनुसार तुरंत सेवा प्रदाता खोज सकते हैं।'
              : 'Search naturally in English or Hindi—whether you type "Electrician in Delhi" or "बिजली मिस्त्री"—with voice search and PIN code filtering built in.'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
            {lang === 'hi' ? 'सत्यापन और पारदर्शिता' : 'Verified Profiles & Direct Connection'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {lang === 'hi'
              ? 'प्रत्येक पंजीकृत प्रोफेशनल की जांच एडमिन द्वारा की जाती है। ग्राहक बिना किसी बिचौलिए के सीधे कॉल, व्हाट्सएप या पूछताछ कर सकते हैं।'
              : 'Every professional profile undergoes admin review before earning a verification badge. Customers connect directly via Call, WhatsApp, or Enquiry.'}
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => navigate('/find')}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {lang === 'hi' ? 'प्रोफेशनल खोजें' : 'Find Professionals'}
        </button>
        <button
          type="button"
          onClick={() => navigate('/register-professional')}
          className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          {lang === 'hi' ? 'प्रोफेशनल के रूप में जुड़ें' : 'Register as a Professional'}
        </button>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { lang, showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message, websiteUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not send message', 'error');
      } else {
        showToast(
          lang === 'hi'
            ? 'आपका संदेश सफलतापूर्वक प्राप्त हो गया है!'
            : 'Thank you! Your message has been sent to our support team.'
        );
        setName('');
        setEmail('');
        setPhone('');
        setSubject('');
        setMessage('');
      }
    } catch {
      showToast('Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
            {lang === 'hi' ? 'हमसे संपर्क करें' : 'Contact Us'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {lang === 'hi'
              ? 'सहायता, प्रोफ़ाइल सत्यापन या व्यावसायिक साझेदारी के लिए हमें संदेश भेजें।'
              : 'Have questions about finding a professional, profile verification, or listing your services? Reach out to our team.'}
          </p>

          <div className="mt-8 space-y-4 text-sm text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-blue-600 dark:text-indigo-400" />
              <span>support@ourhelps.com</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-blue-600 dark:text-indigo-400" />
              <span className="tabular-nums">+91 11 4000 8200</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-blue-600 dark:text-indigo-400" />
              <span>Connaught Place, New Delhi – 110001, India</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900"
        >
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === 'hi' ? 'पूरा नाम *' : 'Your Name *'}
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={lang === 'hi' ? 'ईमेल पता *' : 'Email Address *'}
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={lang === 'hi' ? 'फ़ोन नंबर' : 'Phone Number'}
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={lang === 'hi' ? 'विषय *' : 'Subject *'}
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <textarea
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={lang === 'hi' ? 'अपना संदेश लिखें *' : 'How can we help you? *'}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            type="submit"
            disabled={sending}
            className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60"
          >
            {sending ? '...' : lang === 'hi' ? 'संदेश भेजें' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
};

export const PrivacyPage: React.FC = () => {
  const { lang } = useApp();
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
        {lang === 'hi' ? 'गोपनीयता नीति (Privacy Policy)' : 'Privacy Policy'}
      </h1>
      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        OURHELPS.COM respects your personal privacy. We collect only the information required to connect customers with verified service professionals, secure your login session via Firebase Authentication, and persist your saved professionals, enquiries, and reviews in our encrypted Cloud SQL PostgreSQL database.
      </p>
      <div className="space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <p><strong>1. Data We Collect:</strong> Google account email and display name upon sign-in; professional registration details explicitly submitted by service providers; customer enquiries and reviews submitted voluntarily.</p>
        <p><strong>2. Public Directory Visibility:</strong> Only approved professional service profiles (business name, occupation, city, service description, charges, and work contact numbers) are displayed publicly in search results.</p>
        <p><strong>3. Security & Control:</strong> Users can clear their recent search history, update profile details, or remove saved favourites anytime from their dashboard.</p>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  const { lang } = useApp();
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
        {lang === 'hi' ? 'नियम एवं शर्तें (Terms & Conditions)' : 'Terms & Conditions'}
      </h1>
      <div className="space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <p><strong>1. Platform Role:</strong> OURHELPS.COM serves as a discovery marketplace connecting customers with independent service providers and skilled workers.</p>
        <p><strong>2. Accuracy & Verification:</strong> Professionals must submit accurate contact details, qualifications, and service rates. False or misleading listings may be suspended or removed by administrators.</p>
        <p><strong>3. Direct Engagement:</strong> Service charges, schedules, and warranties are agreed directly between the customer and the professional. Customers are encouraged to confirm rates before work begins.</p>
      </div>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const { lang } = useApp();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      qEn: 'How do I find a professional near my area or PIN code?',
      qHi: 'मैं अपने क्षेत्र या पिन कोड के पास प्रोफेशनल कैसे खोजूं?',
      aEn: 'Enter the occupation in English or Hindi (e.g., Electrician or बिजली मिस्त्री) and type your city, locality, or 6-digit PIN code in the search bar.',
      aHi: 'खोज बॉक्स में अंग्रेजी या हिंदी में व्यवसाय का नाम (जैसे Electrician या बिजली मिस्त्री) लिखें और अपना शहर, क्षेत्र या 6 अंकों का पिन कोड दर्ज करें।',
    },
    {
      qEn: 'How does profile verification work?',
      qHi: 'प्रोफ़ाइल सत्यापन (Verification) कैसे होता है?',
      aEn: 'Every newly registered professional profile is reviewed by our administration team. Only approved and verified providers receive the Verified badge.',
      aHi: 'प्रत्येक नए पंजीकृत प्रोफेशनल की जानकारी की समीक्षा एडमिन टीम द्वारा की जाती है। सत्यापन के बाद ही सत्यापित बैज दिया जाता है।',
    },
    {
      qEn: 'Is registering as a professional free?',
      qHi: 'क्या प्रोफेशनल के रूप में पंजीकरण निःशुल्क है?',
      aEn: 'Yes, creating your professional profile on OURHELPS.COM and receiving direct customer calls, WhatsApp messages, and enquiries is free.',
      aHi: 'हाँ, OURHELPS.COM पर अपनी प्रोफ़ाइल बनाना और ग्राहकों से सीधे कॉल, व्हाट्सएप और पूछताछ प्राप्त करना निःशुल्क है।',
    },
    {
      qEn: 'Can I search using voice or Hindi?',
      qHi: 'क्या मैं आवाज़ (Voice) या हिंदी में खोज कर सकता हूँ?',
      aEn: 'Yes! Switch the language selector to हिंदी or click the microphone button inside the search bar to speak your search query.',
      aHi: 'हाँ! आप ऊपर भाषा को हिंदी में बदल सकते हैं या खोज बार में माइक बटन दबाकर बोलकर खोज सकते हैं।',
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
        {lang === 'hi' ? 'अक्सर पूछे जाने वाले प्रश्न (FAQ)' : 'Frequently Asked Questions'}
      </h1>
      <div className="mt-8 space-y-3">
        {faqs.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left font-display text-base font-bold text-slate-900 dark:text-white"
              >
                <span>{lang === 'hi' ? item.qHi : item.qEn}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {lang === 'hi' ? item.aHi : item.aEn}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const HelpPage: React.FC = () => {
  const { lang, navigate } = useApp();
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
        {lang === 'hi' ? 'सहायता एवं सपोर्ट केंद्र' : 'Help & Support Center'}
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        {lang === 'hi'
          ? 'ग्राहकों और प्रोफेशनल्स के लिए त्वरित मार्गदर्शिका।'
          : 'Quick step-by-step guides for Customers and Service Professionals.'}
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-blue-700 dark:text-indigo-300">
            {lang === 'hi' ? 'ग्राहकों के लिए' : 'For Customers'}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li>• Use the search bar with city or PIN code to locate nearby pros.</li>
            <li>• Look for the Verified icon for admin-checked providers.</li>
            <li>• Save favourites and track enquiries from your Customer Panel.</li>
            <li>• Use Report Incorrect Profile if any listing has wrong info.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-blue-700 dark:text-indigo-300">
            {lang === 'hi' ? 'प्रोफेशनल्स के लिए' : 'For Professionals'}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li>• Sign in with Google and submit all 16 profile details.</li>
            <li>• Add clear skills, expected charges, and WhatsApp number.</li>
            <li>• Manage incoming customer leads in your Professional Panel.</li>
          </ul>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-6 w-6 text-blue-600" />
          <div>
            <p className="font-display text-base font-bold text-slate-900 dark:text-white">
              {lang === 'hi' ? 'अभी भी सहायता चाहिए?' : 'Still need assistance?'}
            </p>
            <p className="text-xs text-slate-500">
              {lang === 'hi' ? 'हमारी सपोर्ट टीम से सीधे बात करें।' : 'Send a message to our support team.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/contact')}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          {lang === 'hi' ? 'संपर्क करें' : 'Contact Support'}
        </button>
      </div>
    </div>
  );
};
