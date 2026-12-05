import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  Mail,
  MapPin,
  Phone,
  PlusCircle,
  Search,
  ShieldCheck,
  UploadCloud,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface JobItem {
  id: number;
  titleEn: string;
  titleHi: string;
  departmentEn: string;
  departmentHi: string;
  city: string;
  jobType: string;
  experience: string;
  salaryRange: string;
  skills: string;
  descriptionEn: string;
  descriptionHi: string;
  postedByName?: string;
  isActive: boolean;
}

export const CareersJobsSection: React.FC<{ standAlone?: boolean }> = ({
  standAlone = false,
}) => {
  const { lang, navigate, authUser, dashboard, showToast } = useApp();

  // Job search states
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobQuery, setJobQuery] = useState('');
  const [jobCity, setJobCity] = useState('');
  const [jobType, setJobType] = useState('');

  // Job application & Drop CV states
  const formRef = useRef<HTMLFormElement>(null);
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [applicantCity, setApplicantCity] = useState('');
  const [experience, setExperience] = useState('');
  const [preferredRole, setPreferredRole] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState(''); // honeypot
  const [cvFile, setCvFile] = useState<{
    name: string;
    type: string;
    size: number;
    dataUrl: string;
  } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [submittingApp, setSubmittingApp] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const fetchJobs = useCallback(async () => {
    setLoadingJobs(true);
    try {
      const p = new URLSearchParams();
      if (jobQuery.trim()) p.set('q', jobQuery.trim());
      if (jobCity) p.set('city', jobCity);
      if (jobType) p.set('jobType', jobType);
      const res = await fetch(`/api/jobs?${p.toString()}`);
      if (res.ok) {
        setJobs(await res.json());
      }
    } catch {
      setJobs([]);
    } finally {
      setLoadingJobs(false);
    }
  }, [jobQuery, jobCity, jobType]);

  useEffect(() => {
    const timer = setTimeout(fetchJobs, 150);
    return () => clearTimeout(timer);
  }, [fetchJobs]);

  const availableCities = useMemo(() => {
    const set = new Set<string>();
    for (const j of jobs) {
      if (j.city) set.add(j.city);
    }
    return Array.from(set);
  }, [jobs]);

  const handleCvFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      showToast(
        lang === 'hi'
          ? 'CV फ़ाइल 2.5 MB से छोटी होनी चाहिए।'
          : 'CV file must be smaller than 2.5 MB.',
        'error'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCvFile({
          name: file.name,
          type: file.type || 'application/pdf',
          size: file.size,
          dataUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectJob = (job: JobItem) => {
    setSelectedJobId(String(job.id));
    setPreferredRole(lang === 'hi' ? job.titleHi : job.titleEn);
    setSubmittedSuccess(false);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cvFile) {
      showToast(
        lang === 'hi'
          ? 'कृपया अपना CV (PDF/DOC) अपलोड या ड्रॉप करें।'
          : 'Please upload or drop your CV file before submitting.',
        'error'
      );
      return;
    }
    setSubmittingApp(true);
    try {
      const selectedJob = jobs.find((j) => String(j.id) === selectedJobId);
      const res = await fetch('/api/jobs/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: selectedJob ? selectedJob.id : null,
          jobTitle: selectedJob
            ? selectedJob.titleEn
            : preferredRole || 'General CV Drop',
          applicantName,
          email: applicantEmail,
          phone: applicantPhone,
          city: applicantCity,
          experience,
          preferredRole,
          portfolioUrl,
          coverNote,
          cvFileName: cvFile.name,
          cvMimeType: cvFile.type,
          cvFileSize: cvFile.size,
          cvDataUrl: cvFile.dataUrl,
          websiteUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not submit application', 'error');
      } else {
        setSubmittedSuccess(true);
        showToast(
          lang === 'hi'
            ? 'आपका आवेदन और CV सफलतापूर्वक जमा हो गया!'
            : 'Application and CV submitted successfully!'
        );
        setApplicantName('');
        setApplicantEmail('');
        setApplicantPhone('');
        setApplicantCity('');
        setExperience('');
        setPreferredRole('');
        setPortfolioUrl('');
        setCoverNote('');
        setSelectedJobId('');
        setCvFile(null);
      }
    } catch {
      showToast('Failed to submit job application', 'error');
    } finally {
      setSubmittingApp(false);
    }
  };

  return (
    <section
      className={
        standAlone
          ? ''
          : 'border-t border-stone-200 pt-12 dark:border-stone-800'
      }
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            <Briefcase className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'OURHELPS.COM में करियर' : 'CAREERS AT OURHELPS.COM'}
          </span>
          {standAlone ? (
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-stone-950 dark:text-white">
              {lang === 'hi'
                ? 'नौकरी खोजें और अपना CV अपलोड करें'
                : 'Search Open Jobs & Drop Your CV'}
            </h1>
          ) : (
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-stone-950 dark:text-white">
              {lang === 'hi'
                ? 'नौकरी खोजें और अपना CV अपलोड करें'
                : 'Search Open Jobs & Drop Your CV'}
            </h2>
          )}
          <p className="mt-1.5 max-w-2xl text-sm text-stone-600 dark:text-stone-400">
            {lang === 'hi'
              ? 'हमारी टीम के साथ जुड़ने के लिए उपलब्ध पद खोजें या किसी भी भविष्य के अवसर के लिए सीधे अपना CV (रिज्यूमे) अपलोड करें।'
              : 'Search open roles across operations, engineering, support, and growth — or drop your CV directly for upcoming opportunities.'}
          </p>
        </div>
        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          <span className="text-xs font-bold text-stone-500 dark:text-stone-400 tabular-nums">
            {jobs.length} {lang === 'hi' ? 'खुले पद उपलब्ध' : 'open positions'}
          </span>
          <button
            type="button"
            onClick={() =>
              navigate(
                authUser && (authUser.role === 'professional' || dashboard?.professionalProfile)
                  ? '/professional-dashboard'
                  : '/register-professional'
              )
            }
            className="group inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 px-5 py-3 text-left text-white shadow-lg shadow-teal-700/25 ring-2 ring-teal-500/30 transition-all duration-200 hover:-translate-y-0.5 hover:from-teal-500 hover:via-emerald-500 hover:to-teal-600 hover:shadow-xl hover:shadow-teal-600/35 dark:from-teal-500 dark:via-emerald-500 dark:to-teal-600 dark:ring-teal-400/30 whitespace-nowrap"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              <PlusCircle className="h-5 w-5 text-white" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                {lang === 'hi' ? 'सेवा प्रदाताओं के लिए' : 'HIRING? FOR SERVICE PROVIDERS'}
              </span>
              <span className="text-sm font-extrabold text-white">
                {lang === 'hi' ? 'नई नौकरी पोस्ट करें' : 'Post a Job Opening'}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 text-emerald-100 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      </div>

        {/* Job Search Filter Bar */}
        <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-12 dark:border-stone-800 dark:bg-[#131720]">
          <div className="relative sm:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={jobQuery}
              onChange={(e) => setJobQuery(e.target.value)}
              placeholder={
                lang === 'hi'
                  ? 'पद का नाम, कौशल या विभाग खोजें (जैसे Developer, Support)...'
                  : 'Search job title, skill, or department...'
              }
              className="h-11 w-full rounded-xl bg-[#FAF8F5] pl-10 pr-4 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-[#0B0E14] dark:text-stone-100"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              value={jobCity}
              onChange={(e) => setJobCity(e.target.value)}
              className="h-11 w-full rounded-xl bg-[#FAF8F5] px-3 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-[#0B0E14] dark:text-stone-100"
            >
              <option value="">{lang === 'hi' ? 'सभी शहर / रिमोट' : 'All Cities / Remote'}</option>
              <option value="Ghaziabad">Ghaziabad</option>
              <option value="Delhi">Delhi NCR</option>
              <option value="Remote">Remote</option>
              {availableCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="h-11 w-full rounded-xl bg-[#FAF8F5] px-3 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-[#0B0E14] dark:text-stone-100"
            >
              <option value="">{lang === 'hi' ? 'सभी कार्य प्रकार' : 'All Job Types'}</option>
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time">Part-Time / Contract</option>
              <option value="Remote">Remote</option>
            </select>
          </div>
        </div>

        {/* Job Results Grid + Application Form */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Open Positions List */}
          <div className="space-y-4 lg:col-span-7">
            {loadingJobs ? (
              [1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-40 animate-pulse rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-[#131720]"
                />
              ))
            ) : jobs.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-stone-800 dark:bg-[#131720]">
                <p className="font-display text-base font-bold text-stone-900 dark:text-white">
                  {lang === 'hi'
                    ? 'कोई मिलते-जुलते पद नहीं मिले'
                    : 'No exact job openings match your filter'}
                </p>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                  {lang === 'hi'
                    ? 'आप दाईं ओर फॉर्म से सीधे अपना CV ड्रॉप कर सकते हैं!'
                    : 'You can reset filters or drop your CV directly in the form for future openings.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setJobQuery('');
                    setJobCity('');
                    setJobType('');
                  }}
                  className="mt-4 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white"
                >
                  {lang === 'hi' ? 'फ़िल्टर रीसेट करें' : 'Reset Search'}
                </button>
              </div>
            ) : (
              jobs.map((job) => (
                <article
                  key={job.id}
                  className={`rounded-2xl border bg-white p-5 transition-all dark:bg-[#131720] ${
                    selectedJobId === String(job.id)
                      ? 'border-orange-500 ring-2 ring-orange-500/20'
                      : 'border-stone-200 hover:border-orange-300 dark:border-stone-800 dark:hover:border-orange-700'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
                        {lang === 'hi' ? job.departmentHi : job.departmentEn}
                      </span>
                      <h3 className="mt-2 font-display text-lg font-extrabold text-stone-950 dark:text-white">
                        {lang === 'hi' ? job.titleHi : job.titleEn}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectJob(job)}
                      className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 transition-colors dark:bg-orange-600 dark:hover:bg-orange-700 shrink-0"
                    >
                      {lang === 'hi' ? 'आवेदन करें / CV भेजें' : 'Apply Now'}
                    </button>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 dark:text-stone-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-orange-600" />
                      {job.city}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-teal-600" />
                      {job.jobType}
                    </span>
                    <span className="font-semibold text-stone-800 dark:text-stone-200">
                      {job.experience}
                    </span>
                    <span className="font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                      {job.salaryRange}
                    </span>
                    {job.postedByName && (
                      <span className="text-stone-500 dark:text-stone-400">
                        · {lang === 'hi' ? 'पोस्ट:' : 'By'} <strong>{job.postedByName}</strong>
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-xs sm:text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                    {lang === 'hi' ? job.descriptionHi : job.descriptionEn}
                  </p>

                  {job.skills && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {job.skills.split(',').map((s) => (
                        <span
                          key={s.trim()}
                          className="rounded-md border border-stone-200 bg-[#FAF8F5] px-2 py-0.5 text-[11px] font-medium text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
                        >
                          {s.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              ))
            )}
          </div>

          {/* Job Application + Drop CV Form */}
          <form
            ref={formRef}
            onSubmit={handleApplySubmit}
            className="lg:col-span-5 sticky top-24 space-y-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-[#131720]"
          >
            <div>
              <h3 className="font-display text-xl font-extrabold text-stone-950 dark:text-white">
                {lang === 'hi' ? 'नौकरी आवेदन और CV ड्रॉप' : 'Job Application & Drop CV'}
              </h3>
              <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                {lang === 'hi'
                  ? 'किसी पद के लिए आवेदन करें या सामान्य समीक्षा के लिए अपना CV अपलोड करें।'
                  : 'Apply for an open role or drop your CV for general consideration.'}
              </p>
            </div>

            {submittedSuccess && (
              <div className="flex items-start gap-2 rounded-2xl border border-teal-200 bg-teal-50 p-3.5 text-xs font-semibold text-teal-900 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  {lang === 'hi'
                    ? 'धन्यवाद! आपका आवेदन और CV हमारी भर्ती टीम तक पहुँच गया है।'
                    : 'Thank you! Your application and CV have been received by our hiring team.'}
                </span>
              </div>
            )}

            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700 dark:text-stone-300">
                {lang === 'hi' ? 'आवेदन का पद' : 'Position Applying For'}
              </label>
              <select
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-xs font-semibold text-stone-900 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
              >
                <option value="">
                  {lang === 'hi'
                    ? 'सामान्य CV ड्रॉप (कोई भी उपयुक्त पद)'
                    : 'General CV Drop (Future Openings)'}
                </option>
                {jobs.map((j) => (
                  <option key={j.id} value={String(j.id)}>
                    {lang === 'hi' ? j.titleHi : j.titleEn} ({j.city})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                placeholder={lang === 'hi' ? 'पूरा नाम *' : 'Full Name *'}
                className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
              />
              <input
                type="tel"
                required
                value={applicantPhone}
                onChange={(e) => setApplicantPhone(e.target.value)}
                placeholder={lang === 'hi' ? 'मोबाइल नंबर *' : 'Mobile Number *'}
                className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="email"
                required
                value={applicantEmail}
                onChange={(e) => setApplicantEmail(e.target.value)}
                placeholder={lang === 'hi' ? 'ईमेल पता *' : 'Email Address *'}
                className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
              />
              <input
                type="text"
                value={applicantCity}
                onChange={(e) => setApplicantCity(e.target.value)}
                placeholder={lang === 'hi' ? 'शहर (जैसे गाजियाबाद)' : 'Current City'}
                className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder={lang === 'hi' ? 'अनुभव (जैसे 2 वर्ष)' : 'Experience (e.g. 2 yrs / Fresher)'}
                className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
              />
              <input
                type="text"
                value={preferredRole}
                onChange={(e) => setPreferredRole(e.target.value)}
                placeholder={lang === 'hi' ? 'पसंदीदा भूमिका / कौशल' : 'Preferred Role / Skill'}
                className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
              />
            </div>

            <input
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder={lang === 'hi' ? 'LinkedIn / पोर्टफोलियो लिंक (वैकल्पिक)' : 'LinkedIn / Portfolio URL (optional)'}
              className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
            />

            {/* Drag & Drop CV Upload Zone */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-300">
                {lang === 'hi' ? 'अपना CV / रिज्यूमे ड्रॉप करें *' : 'Drop Your CV / Resume *'}
              </label>

              {!cvFile ? (
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    handleCvFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
                    dragOver
                      ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/30'
                      : 'border-stone-300 bg-[#FAF8F5] hover:border-orange-400 dark:border-stone-700 dark:bg-[#0B0E14]'
                  }`}
                >
                  <UploadCloud className="h-8 w-8 text-orange-600 dark:text-orange-400" />
                  <p className="mt-2 text-xs font-bold text-stone-800 dark:text-stone-200">
                    {lang === 'hi'
                      ? 'CV फ़ाइल यहाँ खींचकर छोड़ें या चुनने के लिए क्लिक करें'
                      : 'Drag & drop your CV here, or click to browse'}
                  </p>
                  <p className="mt-1 text-[11px] text-stone-500">
                    PDF, DOC, DOCX (Max 2.5 MB)
                  </p>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={(e) => handleCvFile(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="flex items-center justify-between rounded-2xl border border-teal-200 bg-teal-50 px-3.5 py-3 text-xs dark:border-teal-800 dark:bg-teal-950/40">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="h-5 w-5 shrink-0 text-teal-700 dark:text-teal-400" />
                    <div className="min-w-0">
                      <p className="truncate font-bold text-stone-900 dark:text-white">
                        {cvFile.name}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {(cvFile.size / 1024).toFixed(0)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCvFile(null)}
                    aria-label="Remove CV"
                    className="rounded-lg p-1 text-stone-500 hover:bg-white hover:text-red-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <textarea
              rows={3}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder={
                lang === 'hi'
                  ? 'अपने बारे में संक्षिप्त नोट लिखें (वैकल्पिक)...'
                  : 'Brief cover note or availability (optional)...'
              }
              className="w-full rounded-xl border border-stone-200 bg-[#FAF8F5] p-3 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-100"
            />

            <button
              type="submit"
              disabled={submittingApp}
              className="w-full rounded-xl bg-orange-600 py-3 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-60 transition-colors"
            >
              {submittingApp
                ? '...'
                : lang === 'hi'
                  ? 'आवेदन और CV जमा करें'
                  : 'Submit Application & CV'}
            </button>
          </form>
        </div>
    </section>
  );
};

export const JobsPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <CareersJobsSection standAlone />
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const { lang, navigate } = useApp();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      <section>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          {lang === 'hi' ? 'हमारे बारे में और करियर' : 'ABOUT US & CAREERS'}
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-stone-950 dark:text-white sm:text-4xl">
          {lang === 'hi' ? 'OURHELPS.COM के बारे में' : 'About OURHELPS.COM'}
        </h1>
        <p className="mt-4 max-w-3xl text-base sm:text-lg leading-relaxed text-stone-600 dark:text-stone-300">
          {lang === 'hi'
            ? 'OURHELPS.COM – हर काम के लिए, हर प्रोफेशनल एक जगह! हमारा उद्देश्य भारत के हर परिवार और व्यवसाय को विश्वसनीय कारीगरों, तकनीशियनों, शिक्षकों, डॉक्टरों और सलाहकारों से सीधे जोड़ना है।'
            : 'OURHELPS.COM is India’s all-in-one discovery platform connecting households, students, patients, and businesses directly with verified professionals, skilled technicians, freelancers, and local helpers.'}
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-[#131720]">
            <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
              {lang === 'hi' ? 'द्विभाषी और सरल खोज' : 'Bilingual English & Hindi Access'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              {lang === 'hi'
                ? 'ग्राहक अंग्रेजी या हिंदी (जैसे Electrician या बिजली मिस्त्री) दोनों भाषाओं में अपने शहर या पिन कोड के अनुसार तुरंत सेवा प्रदाता खोज सकते हैं।'
                : 'Search naturally in English or Hindi—whether you type "Electrician in Delhi" or "बिजली मिस्त्री"—with voice search and PIN code filtering built in.'}
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-[#131720]">
            <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
              {lang === 'hi' ? 'सत्यापन और पारदर्शिता' : 'Verified Profiles & Direct Connection'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              {lang === 'hi'
                ? 'प्रत्येक पंजीकृत प्रोफेशनल की जांच एडमिन द्वारा की जाती है। ग्राहक बिना किसी बिचौलिए के सीधे कॉल, व्हाट्सएप या पूछताछ कर सकते हैं।'
                : 'Every professional profile undergoes admin review before earning a verification badge. Customers connect directly via Call, WhatsApp, or Enquiry.'}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('/find')}
            className="rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white hover:bg-orange-700"
          >
            {lang === 'hi' ? 'प्रोफेशनल खोजें' : 'Find Professionals'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/register-professional')}
            className="rounded-xl border border-stone-200 bg-white px-5 py-3 text-sm font-bold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:bg-[#131720] dark:text-stone-200"
          >
            {lang === 'hi' ? 'प्रोफेशनल के रूप में जुड़ें' : 'Register as a Professional'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/jobs')}
            className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-5 py-3 text-sm font-bold text-teal-800 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300"
          >
            <UploadCloud className="h-4 w-4" />
            <span>{lang === 'hi' ? 'नौकरी खोजें / CV भेजें' : 'Browse Jobs & Drop CV'}</span>
          </button>
        </div>
      </section>

      <CareersJobsSection />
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

          <div className="mt-8 space-y-4 text-sm text-stone-700 dark:text-stone-300">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 shrink-0 text-orange-600 dark:text-orange-400" />
              <a
                href="mailto:bhimkumarbohara@gmail.com"
                className="font-medium hover:text-orange-600 hover:underline dark:hover:text-orange-400"
              >
                bhimkumarbohara@gmail.com
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 shrink-0 text-orange-600 dark:text-orange-400" />
              <a
                href="tel:+918588040728"
                className="font-medium tabular-nums hover:text-orange-600 hover:underline dark:hover:text-orange-400"
              >
                +91 8588040728
              </a>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-orange-600 dark:text-orange-400" />
              <span>A - 849, Rajeev Colony, Mohan Nagar, Ghaziabad, 201007, Uttar Pradesh</span>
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
            className="rounded-xl bg-orange-600 px-6 py-3 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-60"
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
      <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">
        OURHELPS.COM respects your personal privacy. We collect only the information required to connect customers with verified service professionals, secure your account session with encrypted password hashing and signed tokens, and persist your saved professionals, enquiries, and reviews in our MongoDB database.
      </p>
      <div className="space-y-4 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
        <p><strong>1. Data We Collect:</strong> Account email, name, and phone number upon registration; professional listing details explicitly submitted by service providers; customer enquiries and reviews submitted voluntarily.</p>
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
          <h2 className="font-display text-lg font-bold text-orange-700 dark:text-orange-400">
            {lang === 'hi' ? 'प्रोफेशनल्स के लिए' : 'For Professionals'}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-stone-600 dark:text-stone-300">
            <li>• Create your account and submit your 3-step service profile.</li>
            <li>• Add clear skills, expected charges, and WhatsApp number.</li>
            <li>• Manage incoming customer leads in your Provider Admin Panel.</li>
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
          className="rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
        >
          {lang === 'hi' ? 'संपर्क करें' : 'Contact Support'}
        </button>
      </div>
    </div>
  );
};
