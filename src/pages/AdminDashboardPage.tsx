import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  CheckCircle2,
  FileText,
  Layers,
  Megaphone,
  MessageSquare,
  ShieldAlert,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

type AdminTab =
  | 'overview'
  | 'professionals'
  | 'taxonomy'
  | 'users'
  | 'moderation'
  | 'inbox'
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
  city: string;
  pinCode: string;
  mobile: string;
  email: string;
  experienceYears: number;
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
  isActive: boolean;
}

export const AdminDashboardPage: React.FC = () => {
  const {
    lang,
    firebaseUser,
    dashboard,
    bootstrap,
    refreshBootstrap,
    getIdToken,
    loginWithGoogle,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [pros, setPros] = useState<AdminPro[]>([]);
  const [usersList, setUsersList] = useState<AdminUser[]>([]);
  const [reviewsList, setReviewsList] = useState<AdminReview[]>([]);
  const [reportsList, setReportsList] = useState<AdminReport[]>([]);
  const [enquiriesList, setEnquiriesList] = useState<AdminEnquiry[]>([]);
  const [contactsList, setContactsList] = useState<AdminContact[]>([]);
  const [adsList, setAdsList] = useState<AdminAd[]>([]);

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
      if (!token) throw new Error('Not authenticated');
      return fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(options?.headers || {}),
        },
      });
    },
    [getIdToken]
  );

  const loadTabData = useCallback(async () => {
    if (dashboard?.user.role !== 'admin') return;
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
      } else if (tab === 'content') {
        const res = await authFetch('/api/admin/ads');
        if (res.ok) setAdsList(await res.json());
      }
    } catch (error) {
      console.error('Admin fetch error:', error);
    }
  }, [authFetch, dashboard?.user.role, tab]);

  useEffect(() => {
    loadTabData();
  }, [loadTabData]);

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            Admin Console
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Sign in with the administrator Google account to manage OURHELPS.COM.
          </p>
          <button
            type="button"
            onClick={loginWithGoogle}
            className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white"
          >
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  if (dashboard?.user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-500" />
          <h1 className="mt-3 font-display text-xl font-bold text-slate-950 dark:text-white">
            Admin Access Restricted
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Signed in as {firebaseUser.email}. Administrator privileges are required.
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
      loadTabData();
      refreshBootstrap();
    }
  };

  const deletePro = async (id: number) => {
    const res = await authFetch(`/api/admin/professionals/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Professional removed');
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

  const sidebarItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: lang === 'hi' ? 'सारांश और विश्लेषण' : 'Analytics Overview', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'professionals', label: lang === 'hi' ? 'प्रोफेशनल्स प्रबंधन' : 'Professionals', icon: <Briefcase className="h-4 w-4" /> },
    { id: 'taxonomy', label: lang === 'hi' ? 'श्रेणियाँ और व्यवसाय' : 'Categories & Occupations', icon: <Layers className="h-4 w-4" /> },
    { id: 'users', label: lang === 'hi' ? 'उपयोगकर्ता प्रबंधन' : 'Users & Roles', icon: <Users className="h-4 w-4" /> },
    { id: 'moderation', label: lang === 'hi' ? 'समीक्षा और रिपोर्ट' : 'Reviews & Reports', icon: <Star className="h-4 w-4" /> },
    { id: 'inbox', label: lang === 'hi' ? 'पूछताछ और संदेश' : 'Enquiries & Contact', icon: <MessageSquare className="h-4 w-4" /> },
    { id: 'content', label: lang === 'hi' ? 'सामग्री और विज्ञापन' : 'Content & Ads', icon: <Megaphone className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar (240px equivalent on lg) */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="px-3 py-2">
              <p className="text-xs font-semibold text-slate-400">OURHELPS.COM</p>
              <h1 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                {lang === 'hi' ? 'एडमिन कंट्रोल पैनल' : 'Admin Dashboard'}
              </h1>
            </div>
            <nav className="mt-2 space-y-1">
              {sidebarItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                    tab === item.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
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
                  { label: 'Pending Approvals', val: overview.metrics.pendingApprovals },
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
                    className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {m.label}
                    </p>
                    <p className="mt-1 font-mono-num text-2xl font-bold text-slate-950 dark:text-white">
                      {m.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                    Top Cities by Registered Professionals
                  </h2>
                  <div className="mt-4 space-y-3">
                    {overview.cityBreakdown.map((c) => (
                      <div key={c.city} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                          <span>{c.city}</span>
                          <span className="font-mono-num">{c.count}</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-blue-600"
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

                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                    Professionals by Category
                  </h2>
                  <div className="mt-4 space-y-3">
                    {overview.categoryBreakdown.map((c) => (
                      <div key={c.categoryName} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                          <span>{c.categoryName}</span>
                          <span className="font-mono-num">{c.count}</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-indigo-600"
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
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                Manage Professional Profiles & Verification
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2.5 pr-4">Name</th>
                      <th className="py-2.5 pr-4">Occupation</th>
                      <th className="py-2.5 pr-4">City / PIN</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 pr-4">Verified</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {pros.map((p) => (
                      <tr key={p.id} className="h-11">
                        <td className="py-2 pr-4 font-semibold text-slate-900 dark:text-white">
                          {p.fullName}
                        </td>
                        <td className="py-2 pr-4 text-slate-600 dark:text-slate-300">
                          {p.occupationNameEn}
                        </td>
                        <td className="py-2 pr-4 text-slate-600 dark:text-slate-300 tabular-nums">
                          {p.city} ({p.pinCode})
                        </td>
                        <td className="py-2 pr-4">
                          <select
                            value={p.status}
                            onChange={(e) => updatePro(p.id, { status: e.target.value })}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
                          >
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                            <option value="suspended">Suspended</option>
                          </select>
                        </td>
                        <td className="py-2 pr-4">
                          <button
                            type="button"
                            onClick={() => updatePro(p.id, { isVerified: !p.isVerified })}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold ${
                              p.isVerified
                                ? 'bg-blue-50 text-blue-700 dark:bg-indigo-950 dark:text-indigo-300'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{p.isVerified ? 'Verified' : 'Verify'}</span>
                          </button>
                        </td>
                        <td className="py-2 text-right">
                          <button
                            type="button"
                            onClick={() => deletePro(p.id)}
                            className="inline-flex items-center gap-1 text-red-600 hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'taxonomy' && (
            <div className="space-y-6">
              {/* Add Category */}
              <form
                onSubmit={addCategory}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  Add New Service Category
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <input
                    type="text"
                    required
                    value={newCatCode}
                    onChange={(e) => setNewCatCode(e.target.value)}
                    placeholder="Code (M)"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm sm:col-span-2 dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    required
                    value={newCatEn}
                    onChange={(e) => setNewCatEn(e.target.value)}
                    placeholder="Category Name (English)"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm sm:col-span-4 dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    required
                    value={newCatHi}
                    onChange={(e) => setNewCatHi(e.target.value)}
                    placeholder="श्रेणी का नाम (हिंदी)"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm sm:col-span-4 dark:border-slate-700 dark:bg-slate-950"
                  />
                  <button
                    type="submit"
                    className="h-10 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white sm:col-span-2"
                  >
                    Add
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {bootstrap?.categories.map((c) => (
                    <div
                      key={c.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700"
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

              {/* Add Occupation */}
              <form
                onSubmit={addOccupation}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  Add New Occupation / Profession
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <select
                    value={newOccCatId}
                    onChange={(e) => setNewOccCatId(Number(e.target.value))}
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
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
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    required
                    value={newOccEn}
                    onChange={(e) => setNewOccEn(e.target.value)}
                    placeholder="Occupation Name (English)"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    required
                    value={newOccHi}
                    onChange={(e) => setNewOccHi(e.target.value)}
                    placeholder="व्यवसाय का नाम (हिंदी)"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-3 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white"
                >
                  Add Occupation
                </button>

                <div className="mt-5 max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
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
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                Manage Users & Roles
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">Email</th>
                      <th className="py-2 pr-4">Role</th>
                      <th className="py-2 pr-4">Account</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {usersList.map((u) => (
                      <tr key={u.id} className="h-10">
                        <td className="py-2 pr-4 font-medium">{u.name || '—'}</td>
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
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-950"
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
                            className={`rounded-lg px-2.5 py-1 font-semibold ${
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
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Reported Profiles ({reportsList.length})
                </h2>
                <div className="mt-4 space-y-3">
                  {reportsList.map((r) => (
                    <div
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950"
                    >
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          {r.professionalName} — {r.reason}
                        </p>
                        <p className="mt-1 text-slate-600 dark:text-slate-400">{r.details}</p>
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
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 dark:border-slate-700 dark:bg-slate-900"
                      >
                        <option value="open">Open</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="dismissed">Dismissed</option>
                      </select>
                    </div>
                  ))}
                  {reportsList.length === 0 && (
                    <p className="text-xs text-slate-500">No profile reports submitted.</p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Customer Reviews ({reviewsList.length})
                </h2>
                <div className="mt-4 space-y-3">
                  {reviewsList.map((rev) => (
                    <div
                      key={rev.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950"
                    >
                      <div className="max-w-xl">
                        <p className="font-bold text-slate-900 dark:text-white">
                          {rev.customerName} → {rev.professionalName} ({rev.rating}★)
                        </p>
                        <p className="mt-1 text-slate-600 dark:text-slate-300">{rev.comment}</p>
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
                          className="rounded-lg border border-slate-200 px-2.5 py-1 font-semibold dark:border-slate-700"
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
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Contact Us Submissions ({contactsList.length})
                </h2>
                <div className="mt-4 space-y-3">
                  {contactsList.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-950"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 dark:text-white">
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
                          className="rounded-lg bg-blue-600 px-2.5 py-1 font-semibold text-white"
                        >
                          {c.status === 'unread' ? 'Mark Resolved' : 'Resolved'}
                        </button>
                      </div>
                      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{c.message}</p>
                    </div>
                  ))}
                  {contactsList.length === 0 && (
                    <p className="text-xs text-slate-500">No contact messages yet.</p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Recent Platform Enquiries ({enquiriesList.length})
                </h2>
                <div className="mt-4 space-y-3">
                  {enquiriesList.map((e) => (
                    <div
                      key={e.id}
                      className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950"
                    >
                      <p className="font-bold text-slate-900 dark:text-white">
                        {e.senderName} ({e.senderPhone}) → {e.professionalName}
                      </p>
                      <p className="mt-1 text-slate-600 dark:text-slate-300">{e.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'content' && (
            <div className="space-y-6">
              {/* Website Content */}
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
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-600" />
                  <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                    Manage Homepage Bilingual Content
                  </h2>
                </div>
                <div className="mt-4 space-y-3">
                  <select
                    value={contentKey}
                    onChange={(e) => setContentKey(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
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
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    required
                    value={contentHi}
                    onChange={(e) => setContentHi(e.target.value)}
                    placeholder="Hindi Text (हिंदी)"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white"
                  >
                    Update Content
                  </button>
                </div>
              </form>

              {/* Advertisements */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  Manage Advertisements & Promotional Banners
                </h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await authFetch('/api/admin/ads', {
                      method: 'POST',
                      body: JSON.stringify({
                        titleEn: adTitleEn,
                        titleHi: adTitleHi,
                        subtitleEn: adSubEn,
                        subtitleHi: adSubHi,
                        targetUrl: adUrl,
                      }),
                    });
                    if (res.ok) {
                      setAdTitleEn('');
                      setAdTitleHi('');
                      setAdSubEn('');
                      setAdSubHi('');
                      showToast('Advertisement added');
                      loadTabData();
                      refreshBootstrap();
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
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    required
                    value={adTitleHi}
                    onChange={(e) => setAdTitleHi(e.target.value)}
                    placeholder="बैनर शीर्षक (हिंदी)"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    required
                    value={adSubEn}
                    onChange={(e) => setAdSubEn(e.target.value)}
                    placeholder="Subtitle (English)"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    required
                    value={adSubHi}
                    onChange={(e) => setAdSubHi(e.target.value)}
                    placeholder="उपशीर्षक (हिंदी)"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    value={adUrl}
                    onChange={(e) => setAdUrl(e.target.value)}
                    placeholder="Target Route (e.g. /register-professional)"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                  <button
                    type="submit"
                    className="h-10 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white"
                  >
                    Create Banner
                  </button>
                </form>

                <div className="mt-5 space-y-2.5">
                  {adsList.map((ad) => (
                    <div
                      key={ad.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950"
                    >
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{ad.titleEn}</p>
                        <p className="text-slate-500">{ad.subtitleEn}</p>
                      </div>
                      <div className="flex items-center gap-2">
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
                          className={`rounded-lg px-2.5 py-1 font-semibold ${
                            ad.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-200 text-slate-700'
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
        </div>
      </div>
    </div>
  );
};
