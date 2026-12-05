import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  CheckCircle2,
  Eye,
  FileText,
  Layers,
  Lock,
  Megaphone,
  MessageSquare,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

type AdminTab =
  | 'overview'
  | 'professionals'
  | 'taxonomy'
  | 'users'
  | 'moderation'
  | 'inbox'
  | 'jobs'
  | 'content';

interface OverviewPayload {
  metrics: {
    totalProfessionals: number;
    pendingApprovals: number;
    verifiedProfessionals: number;
    totalCustomers: number;
    totalOccupations: number;
    totalCategories: number;
    totalEnquiries: number;
    openReports: number;
    unreadContacts: number;
  };
  cityBreakdown: Array<{ city: string; count: number }>;
  categoryBreakdown: Array<{ categoryName: string; count: number }>;
}

interface AdminPro {
  id: number;
  fullName: string;
  photoUrl?: string;
  city: string;
  locality?: string;
  fullAddress?: string;
  pinCode: string;
  mobile: string;
  whatsapp?: string;
  email: string;
  experienceYears: number;
  skills?: string;
  qualification?: string;
  serviceDescription?: string;
  expectedCharges?: string;
  workingHours?: string;
  status: string;
  isVerified: boolean;
  isFeatured: boolean;
  ratingAvg: number;
  occupationNameEn: string;
  categoryNameEn: string;
}

interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

interface AdminReview {
  id: number;
  professionalName: string;
  customerName: string;
  rating: number;
  comment: string;
  status: string;
}

interface AdminReport {
  id: number;
  professionalId: number;
  professionalName: string;
  reason: string;
  details: string;
  status: string;
}

interface AdminEnquiry {
  id: number;
  professionalName: string;
  senderName: string;
  senderPhone: string;
  city: string;
  message: string;
  status: string;
  createdAt: string;
}

interface AdminContact {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

interface AdminAd {
  id: number;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  placement: string;
  targetUrl: string;
  priority?: number;
  imageUrl?: string;
  videoUrl?: string;
  isActive: boolean;
}

interface AdminAdRequest {
  id: number;
  businessName: string;
  contactName: string;
  phone: string;
  email: string;
  city: string;
  adTitleEn: string;
  adSubtitleEn: string;
  targetUrl: string;
  placement: string;
  preferredPriority: number;
  durationPlan: string;
  imageUrl?: string;
  videoUrl?: string;
  notes: string;
  status: 'pending' | 'approved' | 'rejected';
  publishedAdId?: number;
  createdAt: string;
}

interface AdminJob {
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
  postedByName?: string;
  status?: 'pending' | 'approved' | 'rejected';
  isActive: boolean;
}

export const AdminDashboardPage: React.FC = () => {
  const {
    lang,
    authUser,
    dashboard,
    bootstrap,
    refreshBootstrap,
    getIdToken,
    navigate,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [proFilter, setProFilter] = useState<'all' | 'pending' | 'approved' | 'other'>('all');
  const [inspectedPro, setInspectedPro] = useState<AdminPro | null>(null);

  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [pros, setPros] = useState<AdminPro[]>([]);
  const [usersList, setUsersList] = useState<AdminUser[]>([]);
  const [reviewsList, setReviewsList] = useState<AdminReview[]>([]);
  const [reportsList, setReportsList] = useState<AdminReport[]>([]);
  const [enquiriesList, setEnquiriesList] = useState<AdminEnquiry[]>([]);
  const [contactsList, setContactsList] = useState<AdminContact[]>([]);
  const [adsList, setAdsList] = useState<AdminAd[]>([]);
  const [adRequestsList, setAdRequestsList] = useState<AdminAdRequest[]>([]);
  const [jobsList, setJobsList] = useState<AdminJob[]>([]);

  // Job Create Form
  const [jobTitleEn, setJobTitleEn] = useState('');
  const [jobTitleHi, setJobTitleHi] = useState('');
  const [jobDeptEn, setJobDeptEn] = useState('Operations');
  const [jobCity, setJobCity] = useState('Ghaziabad / Delhi NCR');
  const [jobType, setJobType] = useState('Full-Time');
  const [jobExp, setJobExp] = useState('1–3 years');
  const [jobSalary, setJobSalary] = useState('₹25,000 – ₹40,000 / month');
  const [jobSkills, setJobSkills] = useState('');
  const [jobDescEn, setJobDescEn] = useState('');

  // Taxonomy Add Forms
  const [newCatCode, setNewCatCode] = useState('M');
  const [newCatEn, setNewCatEn] = useState('');
  const [newCatHi, setNewCatHi] = useState('');
  const [newOccCatId, setNewOccCatId] = useState<number>(0);
  const [newOccEn, setNewOccEn] = useState('');
  const [newOccHi, setNewOccHi] = useState('');
  const [newOccKeywords, setNewOccKeywords] = useState('');

  // Content Edit Form
  const [contentKey, setContentKey] = useState('hero_title');
  const [contentEn, setContentEn] = useState('');
  const [contentHi, setContentHi] = useState('');

  // Ad Form
  const [adTitleEn, setAdTitleEn] = useState('');
  const [adTitleHi, setAdTitleHi] = useState('');
  const [adSubEn, setAdSubEn] = useState('');
  const [adSubHi, setAdSubHi] = useState('');
  const [adUrl, setAdUrl] = useState('/register-professional');
  const [adPriority, setAdPriority] = useState('1');
  const [adPlacement, setAdPlacement] = useState('popup_banner');
  const [adImageUrl, setAdImageUrl] = useState('');
  const [adVideoUrl, setAdVideoUrl] = useState('');

  useEffect(() => {
    if (bootstrap?.categories.length && newOccCatId === 0) {
      setNewOccCatId(bootstrap.categories[0].id);
    }
  }, [bootstrap, newOccCatId]);

  useEffect(() => {
    const c = bootstrap?.content?.[contentKey];
    if (c) {
      setContentEn(c.en);
      setContentHi(c.hi);
    }
  }, [bootstrap, contentKey]);

  const authFetch = useCallback(
    async (url: string, options?: RequestInit) => {
      const token = await getIdToken();
      return fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(options?.headers || {}),
        },
      });
    },
    [getIdToken]
  );

  const isAdmin = authUser?.role === 'admin' || dashboard?.user.role === 'admin';

  const loadTabData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      if (tab === 'overview') {
        const res = await authFetch('/api/admin/overview');
        if (res.ok) setOverview(await res.json());
      } else if (tab === 'professionals') {
        const res = await authFetch('/api/admin/professionals');
        if (res.ok) setPros(await res.json());
      } else if (tab === 'users') {
        const res = await authFetch('/api/admin/users');
        if (res.ok) setUsersList(await res.json());
      } else if (tab === 'moderation') {
        const [r1, r2] = await Promise.all([
          authFetch('/api/admin/reviews'),
          authFetch('/api/admin/reports'),
        ]);
        if (r1.ok) setReviewsList(await r1.json());
        if (r2.ok) setReportsList(await r2.json());
      } else if (tab === 'inbox') {
        const [e1, c1] = await Promise.all([
          authFetch('/api/admin/enquiries'),
          authFetch('/api/admin/contact-messages'),
        ]);
        if (e1.ok) setEnquiriesList(await e1.json());
        if (c1.ok) setContactsList(await c1.json());
      } else if (tab === 'jobs') {
        const j1 = await authFetch('/api/admin/jobs');
        if (j1.ok) setJobsList(await j1.json());
      } else if (tab === 'content') {
        const [res, reqRes] = await Promise.all([
          authFetch('/api/admin/ads'),
          authFetch('/api/admin/ad-requests'),
        ]);
        if (res.ok) setAdsList(await res.json());
        if (reqRes.ok) setAdRequestsList(await reqRes.json());
      }
    } catch (error) {
      console.error('Admin fetch error:', error);
    }
  }, [authFetch, isAdmin, tab]);

  useEffect(() => {
    loadTabData();
  }, [loadTabData]);

  if (!authUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-stone-200 bg-white p-8 dark:border-stone-800 dark:bg-[#131720]">
          <h1 className="font-display text-2xl font-extrabold text-stone-950 dark:text-white">
            Platform Admin Console
          </h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            Sign in with your administrator account to approve service providers and manage OURHELPS.COM.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="mt-6 rounded-xl bg-orange-600 px-6 py-3 text-sm font-bold text-white hover:bg-orange-700"
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-stone-200 bg-white p-8 dark:border-stone-800 dark:bg-[#131720]">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-500" />
          <h1 className="mt-3 font-display text-xl font-extrabold text-stone-950 dark:text-white">
            Admin Access Restricted
          </h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            Signed in as {authUser.email}. Administrator privileges are required.
          </p>
        </div>
      </div>
    );
  }

  const updatePro = async (
    id: number,
    patch: { status?: string; isVerified?: boolean; isFeatured?: boolean }
  ) => {
    const res = await authFetch(`/api/admin/professionals/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      showToast('Professional updated');
      setInspectedPro((prev) => (prev && prev.id === id ? { ...prev, ...patch } : prev));
      loadTabData();
      refreshBootstrap();
    }
  };

  const deletePro = async (id: number) => {
    const res = await authFetch(`/api/admin/professionals/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Professional removed');
      setInspectedPro(null);
      loadTabData();
      refreshBootstrap();
    }
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ code: newCatCode, nameEn: newCatEn, nameHi: newCatHi }),
    });
    if (res.ok) {
      setNewCatEn('');
      setNewCatHi('');
      showToast('Category added');
      refreshBootstrap();
    }
  };

  const deleteCategory = async (id: number) => {
    const res = await authFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.ok) {
      showToast('Category deleted');
      refreshBootstrap();
    } else {
      showToast(data.error || 'Cannot delete category', 'error');
    }
  };

  const addOccupation = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/occupations', {
      method: 'POST',
      body: JSON.stringify({
        categoryId: newOccCatId,
        nameEn: newOccEn,
        nameHi: newOccHi,
        keywords: newOccKeywords,
      }),
    });
    if (res.ok) {
      setNewOccEn('');
      setNewOccHi('');
      setNewOccKeywords('');
      showToast('Occupation added');
      refreshBootstrap();
    }
  };

  const deleteOccupation = async (id: number) => {
    const res = await authFetch(`/api/admin/occupations/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.ok) {
      showToast('Occupation deleted');
      refreshBootstrap();
    } else {
      showToast(data.error || 'Cannot delete occupation', 'error');
    }
  };

  const pendingCount = pros.filter((p) => p.status === 'pending').length;
  const visiblePros = pros.filter((p) => {
    if (proFilter === 'pending') return p.status === 'pending';
    if (proFilter === 'approved') return p.status === 'approved';
    if (proFilter === 'other') return p.status === 'rejected' || p.status === 'suspended';
    return true;
  });

  const sidebarItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: lang === 'hi' ? 'सारांश और विश्लेषण' : 'Analytics Overview', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'professionals', label: lang === 'hi' ? 'प्रोफेशनल स्वीकृति' : 'Approvals & Providers', icon: <Briefcase className="h-4 w-4" /> },
    { id: 'taxonomy', label: lang === 'hi' ? 'श्रेणियाँ और व्यवसाय' : 'Categories & Occupations', icon: <Layers className="h-4 w-4" /> },
    { id: 'users', label: lang === 'hi' ? 'उपयोगकर्ता प्रबंधन' : 'Users & Roles', icon: <Users className="h-4 w-4" /> },
    { id: 'moderation', label: lang === 'hi' ? 'समीक्षा और रिपोर्ट' : 'Reviews & Reports', icon: <Star className="h-4 w-4" /> },
    { id: 'inbox', label: lang === 'hi' ? 'पूछताछ और संदेश' : 'Enquiries & Contact', icon: <MessageSquare className="h-4 w-4" /> },
    { id: 'jobs', label: lang === 'hi' ? 'नौकरियां और CV' : 'Jobs & CVs', icon: <FileText className="h-4 w-4" /> },
    { id: 'content', label: lang === 'hi' ? 'सामग्री और विज्ञापन' : 'Content & Ads', icon: <Megaphone className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="sticky top-24 rounded-3xl border border-stone-200 bg-white p-3.5 dark:border-stone-800 dark:bg-[#131720]">
            <div className="px-3 py-2 border-b border-stone-100 dark:border-stone-800">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-orange-600">
                OURHELPS.COM
              </p>
              <h1 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                {lang === 'hi' ? 'एडमिन कंट्रोल पैनल' : 'Admin Dashboard'}
              </h1>
            </div>
            <nav className="mt-2 space-y-1">
              {sidebarItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors whitespace-nowrap ${
                    tab === item.id
                      ? 'bg-stone-900 text-white dark:bg-orange-600'
                      : 'text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <div className="lg:col-span-9 space-y-6">
          {tab === 'overview' && overview && (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[
                  { label: 'Total Professionals', val: overview.metrics.totalProfessionals },
                  { label: 'Pending Approvals', val: overview.metrics.pendingApprovals, highlight: true },
                  { label: 'Verified Professionals', val: overview.metrics.verifiedProfessionals },
                  { label: 'Total Customers', val: overview.metrics.totalCustomers },
                  { label: 'Total Occupations', val: overview.metrics.totalOccupations },
                  { label: 'Service Categories', val: overview.metrics.totalCategories },
                  { label: 'Total Enquiries', val: overview.metrics.totalEnquiries },
                  { label: 'Open Reports', val: overview.metrics.openReports },
                  { label: 'Unread Contact Messages', val: overview.metrics.unreadContacts },
                ].map((m) => (
                  <div
                    key={m.label}
                    className={`rounded-2xl border p-4 ${
                      m.highlight && m.val > 0
                        ? 'border-orange-300 bg-orange-50/70 dark:border-orange-800 dark:bg-orange-950/30'
                        : 'border-stone-200 bg-white dark:border-stone-800 dark:bg-[#131720]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                      {m.label}
                    </p>
                    <p className="mt-1 font-mono-num text-2xl font-extrabold text-stone-950 dark:text-white">
                      {m.val}
                    </p>
                  </div>
                ))}
              </div>

              {overview.metrics.pendingApprovals > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-800 dark:bg-orange-950/30">
                  <p className="text-sm font-bold text-orange-900 dark:text-orange-200">
                    {overview.metrics.pendingApprovals} service provider application(s) waiting for your approval.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setProFilter('pending');
                      setTab('professionals');
                    }}
                    className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
                  >
                    Review Pending Queue
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]">
                  <h2 className="font-display text-base font-extrabold text-stone-950 dark:text-white">
                    Top Cities by Registered Professionals
                  </h2>
                  <div className="mt-4 space-y-3">
                    {overview.cityBreakdown.map((c) => (
                      <div key={c.city} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                          <span>{c.city}</span>
                          <span className="font-mono-num">{c.count}</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                          <div
                            className="h-full rounded-full bg-orange-600"
                            style={{
                              width: `${Math.min(
                                100,
                                (c.count / Math.max(1, overview.metrics.totalProfessionals)) * 100
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]">
                  <h2 className="font-display text-base font-extrabold text-stone-950 dark:text-white">
                    Professionals by Category
                  </h2>
                  <div className="mt-4 space-y-3">
                    {overview.categoryBreakdown.map((c) => (
                      <div key={c.categoryName} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                          <span>{c.categoryName}</span>
                          <span className="font-mono-num">{c.count}</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                          <div
                            className="h-full rounded-full bg-teal-600"
                            style={{
                              width: `${Math.min(
                                100,
                                (c.count / Math.max(1, overview.metrics.totalProfessionals)) * 100
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'professionals' && (
            <div className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-6 dark:border-stone-800 dark:bg-[#131720]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                  Service Provider Approvals & Verification
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all' as const, label: `All (${pros.length})` },
                    { id: 'pending' as const, label: `Pending (${pendingCount})` },
                    { id: 'approved' as const, label: 'Approved' },
                    { id: 'other' as const, label: 'Rejected / Suspended' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setProFilter(f.id)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                        proFilter === f.id
                          ? 'bg-orange-600 text-white'
                          : 'bg-[#FAF8F5] text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 text-stone-500 dark:border-stone-800">
                      <th className="py-2.5 pr-4">Provider</th>
                      <th className="py-2.5 pr-4">Occupation</th>
                      <th className="py-2.5 pr-4">City / PIN</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 pr-4">Badges</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                    {visiblePros.map((p) => (
                      <tr key={p.id} className="h-12">
                        <td className="py-2 pr-4 font-bold text-stone-900 dark:text-white">
                          {p.fullName}
                        </td>
                        <td className="py-2 pr-4 text-stone-600 dark:text-stone-300">
                          {p.occupationNameEn}
                        </td>
                        <td className="py-2 pr-4 text-stone-600 dark:text-stone-300 tabular-nums">
                          {p.city} ({p.pinCode})
                        </td>
                        <td className="py-2 pr-4">
                          <select
                            value={p.status}
                            onChange={(e) => updatePro(p.id, { status: e.target.value })}
                            className="rounded-lg border border-stone-200 bg-[#FAF8F5] px-2 py-1 text-xs font-semibold dark:border-stone-700 dark:bg-stone-900"
                          >
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                            <option value="suspended">Suspended</option>
                          </select>
                        </td>
                        <td className="py-2 pr-4">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => updatePro(p.id, { isVerified: !p.isVerified })}
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-bold ${
                                p.isVerified
                                  ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                                  : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
                              }`}
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              <span>{p.isVerified ? 'Verified' : 'Verify'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => updatePro(p.id, { isFeatured: !p.isFeatured })}
                              title="Toggle Featured"
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-bold ${
                                p.isFeatured
                                  ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                  : 'bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400'
                              }`}
                            >
                              <Sparkles className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                        <td className="py-2 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setInspectedPro(p)}
                              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1 font-bold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200"
                            >
                              <Eye className="h-3 w-3" />
                              <span>Review</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => deletePro(p.id)}
                              className="inline-flex items-center gap-1 text-red-600 hover:underline p-1"
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {visiblePros.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-stone-500">
                          No service providers match this filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'taxonomy' && (
            <div className="space-y-6">
              <form
                onSubmit={addCategory}
                className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]"
              >
                <h2 className="font-display text-base font-extrabold text-stone-950 dark:text-white">
                  Add New Service Category
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <input
                    type="text"
                    required
                    value={newCatCode}
                    onChange={(e) => setNewCatCode(e.target.value)}
                    placeholder="Code (M)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm sm:col-span-2 dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    required
                    value={newCatEn}
                    onChange={(e) => setNewCatEn(e.target.value)}
                    placeholder="Category Name (English)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm sm:col-span-4 dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    required
                    value={newCatHi}
                    onChange={(e) => setNewCatHi(e.target.value)}
                    placeholder="श्रेणी का नाम (हिंदी)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm sm:col-span-4 dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <button
                    type="submit"
                    className="h-10 rounded-xl bg-orange-600 px-4 text-sm font-bold text-white sm:col-span-2"
                  >
                    Add
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {bootstrap?.categories.map((c) => (
                    <div
                      key={c.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-1.5 text-xs dark:border-stone-700"
                    >
                      <span className="font-semibold">
                        {c.code}. {c.nameEn} ({c.nameHi})
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteCategory(c.id)}
                        className="text-red-500 hover:text-red-700"
                        title="Delete category"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </form>

              <form
                onSubmit={addOccupation}
                className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]"
              >
                <h2 className="font-display text-base font-extrabold text-stone-950 dark:text-white">
                  Add New Occupation / Profession
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <select
                    value={newOccCatId}
                    onChange={(e) => setNewOccCatId(Number(e.target.value))}
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  >
                    {bootstrap?.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code}. {c.nameEn}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newOccKeywords}
                    onChange={(e) => setNewOccKeywords(e.target.value)}
                    placeholder="Search keywords (optional)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    required
                    value={newOccEn}
                    onChange={(e) => setNewOccEn(e.target.value)}
                    placeholder="Occupation Name (English)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    required
                    value={newOccHi}
                    onChange={(e) => setNewOccHi(e.target.value)}
                    placeholder="व्यवसाय का नाम (हिंदी)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-3 rounded-xl bg-orange-600 px-5 py-2 text-sm font-bold text-white"
                >
                  Add Occupation
                </button>

                <div className="mt-5 max-h-64 overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800">
                  {bootstrap?.occupations.map((o) => (
                    <div key={o.id} className="flex items-center justify-between py-2 text-xs">
                      <span>
                        <strong>{o.nameEn}</strong> · {o.nameHi}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteOccupation(o.id)}
                        className="text-red-500 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </form>
            </div>
          )}

          {tab === 'users' && (
            <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]">
              <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                Manage Users & Roles
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 text-stone-500 dark:border-stone-800">
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">Email</th>
                      <th className="py-2 pr-4">Role</th>
                      <th className="py-2 pr-4">Account</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                    {usersList.map((u) => (
                      <tr key={u.id} className="h-10">
                        <td className="py-2 pr-4 font-semibold">{u.name || '—'}</td>
                        <td className="py-2 pr-4">{u.email}</td>
                        <td className="py-2 pr-4">
                          <select
                            value={u.role}
                            onChange={async (e) => {
                              await authFetch(`/api/admin/users/${u.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ role: e.target.value }),
                              });
                              showToast('User role updated');
                              loadTabData();
                            }}
                            className="rounded-lg border border-stone-200 bg-[#FAF8F5] px-2 py-1 dark:border-stone-700 dark:bg-stone-900"
                          >
                            <option value="customer">Customer</option>
                            <option value="professional">Professional</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="py-2 pr-4">
                          <button
                            type="button"
                            onClick={async () => {
                              await authFetch(`/api/admin/users/${u.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ isActive: !u.isActive }),
                              });
                              showToast('Account status updated');
                              loadTabData();
                            }}
                            className={`rounded-lg px-2.5 py-1 font-bold ${
                              u.isActive
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Suspended'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'moderation' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]">
                <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                  Reported Profiles ({reportsList.length})
                </h2>
                <div className="mt-4 space-y-3">
                  {reportsList.map((r) => (
                    <div
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-100 bg-[#FAF8F5] p-3.5 text-xs dark:border-stone-800 dark:bg-[#0B0E14]"
                    >
                      <div>
                        <p className="font-bold text-stone-900 dark:text-white">
                          {r.professionalName} — {r.reason}
                        </p>
                        <p className="mt-1 text-stone-600 dark:text-stone-400">{r.details}</p>
                      </div>
                      <select
                        value={r.status}
                        onChange={async (e) => {
                          await authFetch(`/api/admin/reports/${r.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: e.target.value }),
                          });
                          loadTabData();
                        }}
                        className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 dark:border-stone-700 dark:bg-stone-900"
                      >
                        <option value="open">Open</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="dismissed">Dismissed</option>
                      </select>
                    </div>
                  ))}
                  {reportsList.length === 0 && (
                    <p className="text-xs text-stone-500">No profile reports submitted.</p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]">
                <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                  Customer Reviews ({reviewsList.length})
                </h2>
                <div className="mt-4 space-y-3">
                  {reviewsList.map((rev) => (
                    <div
                      key={rev.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-100 bg-[#FAF8F5] p-3.5 text-xs dark:border-stone-800 dark:bg-[#0B0E14]"
                    >
                      <div className="max-w-xl">
                        <p className="font-bold text-stone-900 dark:text-white">
                          {rev.customerName} → {rev.professionalName} ({rev.rating}★)
                        </p>
                        <p className="mt-1 text-stone-600 dark:text-stone-300">{rev.comment}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/reviews/${rev.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({
                                status: rev.status === 'published' ? 'hidden' : 'published',
                              }),
                            });
                            loadTabData();
                          }}
                          className="rounded-lg border border-stone-200 px-2.5 py-1 font-bold dark:border-stone-700"
                        >
                          {rev.status === 'published' ? 'Hide' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/reviews/${rev.id}`, { method: 'DELETE' });
                            loadTabData();
                          }}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'inbox' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]">
                <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                  Contact Us Submissions ({contactsList.length})
                </h2>
                <div className="mt-4 space-y-3">
                  {contactsList.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-stone-100 bg-[#FAF8F5] p-4 text-xs dark:border-stone-800 dark:bg-[#0B0E14]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900 dark:text-white">
                          {c.subject} — {c.name} ({c.email})
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/contact-messages/${c.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({
                                status: c.status === 'unread' ? 'resolved' : 'unread',
                              }),
                            });
                            loadTabData();
                          }}
                          className="rounded-lg bg-orange-600 px-2.5 py-1 font-bold text-white"
                        >
                          {c.status === 'unread' ? 'Mark Resolved' : 'Resolved'}
                        </button>
                      </div>
                      <p className="mt-2 text-sm text-stone-700 dark:text-stone-300">{c.message}</p>
                    </div>
                  ))}
                  {contactsList.length === 0 && (
                    <p className="text-xs text-stone-500">No contact messages yet.</p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]">
                <h2 className="font-display text-lg font-extrabold text-stone-950 dark:text-white">
                  Recent Platform Enquiries ({enquiriesList.length})
                </h2>
                <div className="mt-4 space-y-3">
                  {enquiriesList.map((e) => (
                    <div
                      key={e.id}
                      className="rounded-xl border border-stone-100 bg-[#FAF8F5] p-3.5 text-xs dark:border-stone-800 dark:bg-[#0B0E14]"
                    >
                      <p className="font-bold text-stone-900 dark:text-white">
                        {e.senderName} ({e.senderPhone}) → {e.professionalName}
                      </p>
                      <p className="mt-1 text-stone-600 dark:text-stone-300">{e.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'jobs' && (
            <div className="space-y-6">
              {/* Strict Privacy Notice: Super Admin approves listings only */}
              <div className="flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50/80 p-4 text-xs text-teal-900 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-200">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" />
                <div>
                  <p className="font-extrabold">
                    Job Listing Approvals Only (Applications Private to Job Posters)
                  </p>
                  <p className="mt-0.5 opacity-90">
                    Super Admin can approve, reject, pause, or delete job listings before they appear publicly. Applicant details and submitted CVs are strictly private and visible only inside the job poster’s own dashboard.
                  </p>
                </div>
              </div>

              {/* Manage & Approve Job Listings */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]">
                <h2 className="font-display text-base font-extrabold text-stone-950 dark:text-white">
                  Approve & Manage Job Listings ({jobsList.length})
                </h2>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await authFetch('/api/admin/jobs', {
                      method: 'POST',
                      body: JSON.stringify({
                        titleEn: jobTitleEn,
                        titleHi: jobTitleHi || jobTitleEn,
                        departmentEn: jobDeptEn,
                        city: jobCity,
                        jobType,
                        experience: jobExp,
                        salaryRange: jobSalary,
                        skills: jobSkills,
                        descriptionEn: jobDescEn,
                      }),
                    });
                    if (res.ok) {
                      setJobTitleEn('');
                      setJobTitleHi('');
                      setJobSkills('');
                      setJobDescEn('');
                      showToast('Job opening posted');
                      loadTabData();
                    }
                  }}
                  className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
                >
                  <input
                    type="text"
                    required
                    value={jobTitleEn}
                    onChange={(e) => setJobTitleEn(e.target.value)}
                    placeholder="Job Title (English) *"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    value={jobTitleHi}
                    onChange={(e) => setJobTitleHi(e.target.value)}
                    placeholder="पद का नाम (हिंदी - वैकल्पिक)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    value={jobDeptEn}
                    onChange={(e) => setJobDeptEn(e.target.value)}
                    placeholder="Department"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    required
                    value={jobCity}
                    onChange={(e) => setJobCity(e.target.value)}
                    placeholder="City / Remote *"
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
                    placeholder="Experience (e.g. 1–3 years)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    value={jobSalary}
                    onChange={(e) => setJobSalary(e.target.value)}
                    placeholder="Salary Range"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    value={jobSkills}
                    onChange={(e) => setJobSkills(e.target.value)}
                    placeholder="Key Skills (comma separated)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <textarea
                    rows={3}
                    required
                    value={jobDescEn}
                    onChange={(e) => setJobDescEn(e.target.value)}
                    placeholder="Job Description *"
                    className="sm:col-span-2 rounded-xl border border-stone-200 bg-[#FAF8F5] p-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 h-10 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white hover:bg-orange-700"
                  >
                    Post Job Opening
                  </button>
                </form>

                <div className="mt-5 space-y-2.5">
                  {jobsList.map((j) => {
                    const jobStatus = j.status || 'approved';
                    return (
                      <div
                        key={j.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-100 bg-[#FAF8F5] p-3.5 text-xs dark:border-stone-800 dark:bg-[#0B0E14]"
                      >
                        <div className="max-w-lg">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-bold text-stone-900 dark:text-white">{j.titleEn}</p>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                                jobStatus === 'approved'
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                  : jobStatus === 'rejected'
                                    ? 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                                    : 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                              }`}
                            >
                              {jobStatus}
                            </span>
                          </div>
                          <p className="mt-0.5 text-stone-500">
                            {j.departmentEn} · {j.city} · {j.jobType} · {j.salaryRange}
                            {j.postedByName ? ` · Posted by: ${j.postedByName}` : ''}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {jobStatus !== 'approved' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await authFetch(`/api/admin/jobs/${j.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ status: 'approved', isActive: true }),
                                });
                                showToast('Job approved & published');
                                loadTabData();
                              }}
                              className="rounded-lg bg-teal-700 px-2.5 py-1 font-bold text-white hover:bg-teal-800"
                            >
                              Approve
                            </button>
                          )}
                          {jobStatus !== 'rejected' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await authFetch(`/api/admin/jobs/${j.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ status: 'rejected' }),
                                });
                                showToast('Job rejected');
                                loadTabData();
                              }}
                              className="rounded-lg border border-red-200 px-2.5 py-1 font-bold text-red-600 hover:bg-red-50"
                            >
                              Reject
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              await authFetch(`/api/admin/jobs/${j.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ isActive: !j.isActive }),
                              });
                              loadTabData();
                            }}
                            className={`rounded-lg px-2.5 py-1 font-bold ${
                              j.isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-stone-200 text-stone-700'
                            }`}
                          >
                            {j.isActive ? 'Active' : 'Paused'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await authFetch(`/api/admin/jobs/${j.id}`, { method: 'DELETE' });
                              loadTabData();
                            }}
                            className="text-red-600 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'content' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await authFetch('/api/admin/content', {
                    method: 'PUT',
                    body: JSON.stringify({ key: contentKey, valueEn: contentEn, valueHi: contentHi }),
                  });
                  if (res.ok) {
                    showToast('Website content updated');
                    refreshBootstrap();
                  }
                }}
                className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]"
              >
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-orange-600" />
                  <h2 className="font-display text-base font-extrabold text-stone-950 dark:text-white">
                    Manage Homepage Bilingual Content
                  </h2>
                </div>
                <div className="mt-4 space-y-3">
                  <select
                    value={contentKey}
                    onChange={(e) => setContentKey(e.target.value)}
                    className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  >
                    <option value="hero_title">Hero Main Heading</option>
                    <option value="hero_subtitle">Hero Subheading</option>
                    <option value="tagline">Brand Tagline</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={contentEn}
                    onChange={(e) => setContentEn(e.target.value)}
                    placeholder="English Text"
                    className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    required
                    value={contentHi}
                    onChange={(e) => setContentHi(e.target.value)}
                    placeholder="Hindi Text (हिंदी)"
                    className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-orange-600 px-5 py-2 text-sm font-bold text-white"
                  >
                    Update Content
                  </button>
                </div>
              </form>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-extrabold text-stone-950 dark:text-white">
                      Manage Promotional Banners & Priority Popup Ads
                    </h2>
                    <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                      Set Priority 1–10 (1 = highest). First visit shows the top-priority ad; subsequent opens and rotations show random ads from the array.
                    </p>
                  </div>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      const res = await authFetch('/api/admin/ads', {
                        method: 'POST',
                        body: JSON.stringify({
                          titleEn: adTitleEn,
                          titleHi: adTitleHi,
                          subtitleEn: adSubEn,
                          subtitleHi: adSubHi,
                          targetUrl: adUrl,
                          priority: Number(adPriority) || 1,
                          placement: adPlacement,
                          imageUrl: adImageUrl.trim(),
                          videoUrl: adVideoUrl.trim(),
                        }),
                      });
                      if (res.ok) {
                        setAdTitleEn('');
                        setAdTitleHi('');
                        setAdSubEn('');
                        setAdSubHi('');
                        setAdImageUrl('');
                        setAdVideoUrl('');
                        setAdPriority('1');
                        showToast('Advertisement added');
                        loadTabData();
                        refreshBootstrap();
                      } else {
                        const err = await res.json().catch(() => ({}));
                        showToast(err.error || 'Could not add advertisement', 'error');
                      }
                    } catch {
                      showToast('Cannot reach backend server right now — please wait 2s and retry.', 'error');
                    }
                  }}
                  className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
                >
                  <input
                    type="text"
                    required
                    value={adTitleEn}
                    onChange={(e) => setAdTitleEn(e.target.value)}
                    placeholder="Banner Title (English)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    required
                    value={adTitleHi}
                    onChange={(e) => setAdTitleHi(e.target.value)}
                    placeholder="बैनर शीर्षक (हिंदी)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    required
                    value={adSubEn}
                    onChange={(e) => setAdSubEn(e.target.value)}
                    placeholder="Subtitle (English)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    required
                    value={adSubHi}
                    onChange={(e) => setAdSubHi(e.target.value)}
                    placeholder="उपशीर्षक (हिंदी)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    value={adUrl}
                    onChange={(e) => setAdUrl(e.target.value)}
                    placeholder="Target Route (e.g. /register-professional)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={adPriority}
                      onChange={(e) => setAdPriority(e.target.value)}
                      placeholder="Priority (1–10)"
                      title="Priority 1 (Highest) to 10 (Lowest)"
                      className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                    />
                    <select
                      value={adPlacement}
                      onChange={(e) => setAdPlacement(e.target.value)}
                      className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-2.5 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                    >
                      <option value="popup_banner">Popup & Banner</option>
                      <option value="homepage_banner">Homepage Banner</option>
                      <option value="directory_spotlight">Spotlight Ad</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={adImageUrl}
                    onChange={(e) => setAdImageUrl(e.target.value)}
                    placeholder="Optional Ad Image URL (https://... or /banner.jpg)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <input
                    type="text"
                    value={adVideoUrl}
                    onChange={(e) => setAdVideoUrl(e.target.value)}
                    placeholder="Optional Video URL (.mp4 / YouTube / Vimeo)"
                    className="h-10 rounded-xl border border-stone-200 bg-[#FAF8F5] px-3 text-sm dark:border-stone-700 dark:bg-[#0B0E14]"
                  />
                  <label className="flex h-10 cursor-pointer items-center justify-between rounded-xl border border-dashed border-stone-300 bg-[#FAF8F5] px-3 text-xs font-semibold text-stone-600 hover:border-orange-400 dark:border-stone-700 dark:bg-[#0B0E14] dark:text-stone-300">
                    <span className="truncate">
                      {adVideoUrl.startsWith('data:video/')
                        ? 'Video file attached'
                        : 'Or Upload MP4/WebM Video (<= 3 MB)'}
                    </span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/ogg"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (file.size > 3 * 1024 * 1024) {
                          showToast('Video file must be under 3 MB (or paste an MP4/YouTube URL)', 'error');
                          return;
                        }
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setAdVideoUrl(reader.result);
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  <button
                    type="submit"
                    className="h-10 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white hover:bg-orange-700"
                  >
                    Create Advertisement
                  </button>
                </form>

                <div className="mt-5 space-y-2.5">
                  {adsList.map((ad) => (
                    <div
                      key={ad.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-100 bg-[#FAF8F5] p-3 text-xs dark:border-stone-800 dark:bg-[#0B0E14]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-orange-100 px-2 py-0.5 font-mono-num text-[11px] font-extrabold text-orange-800 dark:bg-orange-950/70 dark:text-orange-300">
                            Priority #{ad.priority ?? 10}
                          </span>
                          <span className="rounded-md bg-stone-200/80 px-2 py-0.5 text-[10px] font-bold uppercase text-stone-700 dark:bg-stone-800 dark:text-stone-300">
                            {ad.placement.replace(/_/g, ' ')}
                          </span>
                          {ad.videoUrl && (
                            <span className="rounded-md bg-purple-100 px-2 py-0.5 text-[10px] font-bold uppercase text-purple-800 dark:bg-purple-950/60 dark:text-purple-300">
                              VIDEO AD
                            </span>
                          )}
                        </div>
                        <p className="mt-1 font-bold text-stone-900 dark:text-white">{ad.titleEn}</p>
                        <p className="text-stone-500 dark:text-stone-400">{ad.subtitleEn}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-1.5 py-0.5 dark:border-stone-700 dark:bg-stone-900">
                          <button
                            type="button"
                            title="Higher priority (smaller number)"
                            disabled={(ad.priority ?? 10) <= 1}
                            onClick={async () => {
                              const nextP = Math.max(1, (ad.priority ?? 10) - 1);
                              await authFetch(`/api/admin/ads/${ad.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ priority: nextP }),
                              });
                              loadTabData();
                              refreshBootstrap();
                            }}
                            className="px-1.5 py-0.5 font-bold text-stone-700 hover:text-orange-600 disabled:opacity-35 dark:text-stone-300"
                          >
                            ▲
                          </button>
                          <span className="px-1 font-mono-num font-bold text-stone-800 dark:text-stone-200">
                            #{ad.priority ?? 10}
                          </span>
                          <button
                            type="button"
                            title="Lower priority (toward 10)"
                            disabled={(ad.priority ?? 10) >= 10}
                            onClick={async () => {
                              const nextP = Math.min(10, (ad.priority ?? 10) + 1);
                              await authFetch(`/api/admin/ads/${ad.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ priority: nextP }),
                              });
                              loadTabData();
                              refreshBootstrap();
                            }}
                            className="px-1.5 py-0.5 font-bold text-stone-700 hover:text-orange-600 disabled:opacity-35 dark:text-stone-300"
                          >
                            ▼
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/ads/${ad.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ isActive: !ad.isActive }),
                            });
                            loadTabData();
                            refreshBootstrap();
                          }}
                          className={`rounded-lg px-2.5 py-1 font-bold ${
                            ad.isActive
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                              : 'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-400'
                          }`}
                        >
                          {ad.isActive ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/ads/${ad.id}`, { method: 'DELETE' });
                            loadTabData();
                            refreshBootstrap();
                          }}
                          className="text-red-600 hover:underline dark:text-red-400"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#131720]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-extrabold text-stone-950 dark:text-white">
                      Business Advertisement Submissions ({adRequestsList.length})
                    </h2>
                    <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                      Approve a business ad request to publish it automatically into live priority advertisements.
                    </p>
                  </div>
                </div>

                {adRequestsList.length === 0 ? (
                  <p className="mt-4 text-xs text-stone-500 dark:text-stone-400">
                    No business advertisement requests submitted yet.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {adRequestsList.map((reqItem) => (
                      <div
                        key={reqItem.id}
                        className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-stone-100 bg-[#FAF8F5] p-3.5 text-xs dark:border-stone-800 dark:bg-[#0B0E14]"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-stone-950 dark:text-white">
                              {reqItem.businessName}
                            </span>
                            <span className="rounded-md bg-orange-100 px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-orange-800 dark:bg-orange-950/70 dark:text-orange-300">
                              Priority #{reqItem.preferredPriority} · {reqItem.durationPlan}
                            </span>
                            <span
                              className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                                reqItem.status === 'approved'
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                  : reqItem.status === 'rejected'
                                    ? 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                                    : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                              }`}
                            >
                              {reqItem.status}
                            </span>
                            {reqItem.videoUrl && (
                              <span className="rounded-md bg-purple-100 px-2 py-0.5 text-[10px] font-bold uppercase text-purple-800 dark:bg-purple-950/60 dark:text-purple-300">
                                HAS VIDEO
                              </span>
                            )}
                          </div>
                          <p className="font-semibold text-stone-800 dark:text-stone-200">
                            {reqItem.adTitleEn}
                          </p>
                          <p className="text-stone-600 dark:text-stone-400">
                            {reqItem.adSubtitleEn}
                          </p>
                          <p className="text-[11px] text-stone-500 dark:text-stone-400">
                            Contact: {reqItem.contactName} ({reqItem.phone}) · {reqItem.city}
                            {reqItem.notes ? ` · Note: ${reqItem.notes}` : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {reqItem.status !== 'approved' && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const res = await authFetch(`/api/admin/ad-requests/${reqItem.id}`, {
                                    method: 'PATCH',
                                    body: JSON.stringify({
                                      status: 'approved',
                                      priority: reqItem.preferredPriority,
                                    }),
                                  });
                                  if (res.ok) {
                                    showToast('Ad approved & published live!');
                                    loadTabData();
                                    refreshBootstrap();
                                  }
                                } catch {
                                  showToast('Could not approve request', 'error');
                                }
                              }}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                            >
                              Approve & Publish
                            </button>
                          )}
                          {reqItem.status === 'pending' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await authFetch(`/api/admin/ad-requests/${reqItem.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ status: 'rejected' }),
                                });
                                loadTabData();
                              }}
                              className="rounded-lg bg-stone-200 px-2.5 py-1.5 text-xs font-bold text-stone-700 hover:bg-stone-300 dark:bg-stone-800 dark:text-stone-300"
                            >
                              Reject
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              await authFetch(`/api/admin/ad-requests/${reqItem.id}`, {
                                method: 'DELETE',
                              });
                              loadTabData();
                            }}
                            className="text-red-600 hover:underline dark:text-red-400"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Inspect Full Professional Application Modal */}
      {inspectedPro && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl dark:border-stone-800 dark:bg-[#131720]">
            <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-4 dark:border-stone-800">
              <div>
                <h3 className="font-display text-xl font-extrabold text-stone-950 dark:text-white">
                  {inspectedPro.fullName}
                </h3>
                <p className="text-xs font-semibold text-orange-600">
                  {inspectedPro.occupationNameEn} · {inspectedPro.categoryNameEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedPro(null)}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div>
                <span className="font-bold text-stone-500">Mobile / WhatsApp:</span>
                <p className="font-semibold text-stone-900 dark:text-white">
                  {inspectedPro.mobile} / {inspectedPro.whatsapp || '—'}
                </p>
              </div>
              <div>
                <span className="font-bold text-stone-500">Email:</span>
                <p className="font-semibold text-stone-900 dark:text-white">{inspectedPro.email}</p>
              </div>
              <div>
                <span className="font-bold text-stone-500">City & PIN:</span>
                <p className="font-semibold text-stone-900 dark:text-white">
                  {inspectedPro.locality ? `${inspectedPro.locality}, ` : ''}
                  {inspectedPro.city} ({inspectedPro.pinCode})
                </p>
              </div>
              <div>
                <span className="font-bold text-stone-500">Experience & Qualification:</span>
                <p className="font-semibold text-stone-900 dark:text-white">
                  {inspectedPro.experienceYears} yrs · {inspectedPro.qualification || '—'}
                </p>
              </div>
              <div>
                <span className="font-bold text-stone-500">Expected Charges:</span>
                <p className="font-semibold text-stone-900 dark:text-white">
                  {inspectedPro.expectedCharges || '—'}
                </p>
              </div>
              <div>
                <span className="font-bold text-stone-500">Working Hours:</span>
                <p className="font-semibold text-stone-900 dark:text-white">
                  {inspectedPro.workingHours || '—'}
                </p>
              </div>
              <div className="sm:col-span-2">
                <span className="font-bold text-stone-500">Full Address:</span>
                <p className="font-semibold text-stone-900 dark:text-white">
                  {inspectedPro.fullAddress || '—'}
                </p>
              </div>
              <div className="sm:col-span-2">
                <span className="font-bold text-stone-500">Skills:</span>
                <p className="font-semibold text-stone-900 dark:text-white">
                  {inspectedPro.skills || '—'}
                </p>
              </div>
              <div className="sm:col-span-2">
                <span className="font-bold text-stone-500">Service Description:</span>
                <p className="mt-1 text-stone-700 dark:text-stone-300">
                  {inspectedPro.serviceDescription || '—'}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-stone-100 pt-4 dark:border-stone-800">
              <button
                type="button"
                onClick={() => updatePro(inspectedPro.id, { status: 'rejected', isVerified: false })}
                className="rounded-xl border border-red-200 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => updatePro(inspectedPro.id, { status: 'approved' })}
                className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-bold text-white hover:bg-stone-800"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() =>
                  updatePro(inspectedPro.id, { status: 'approved', isVerified: true })
                }
                className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
              >
                Approve & Verify Badge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
