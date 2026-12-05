import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { and, desc, eq } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import {
  advertisements,
  categories,
  contactMessages,
  enquiries,
  favorites,
  occupations,
  professionals,
  recentSearches,
  reports,
  reviews,
  siteContent,
  users,
} from './src/db/schema.ts';
import {
  getAdminOverview,
  getBootstrapData,
  getProfessionalById,
  getSuggestions,
  getUserDashboardData,
  searchProfessionals,
} from './src/db/queries.ts';
import {
  AuthRequest,
  optionalAuth,
  requireAdmin,
  requireAuth,
} from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '2mb' }));

// Simple in-memory rate limiter for public spam protection
const rateHits = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxPerMinute: number): boolean {
  const now = Date.now();
  const entry = rateHits.get(key);
  if (!entry || entry.resetAt < now) {
    rateHits.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= maxPerMinute) {
    return false;
  }
  entry.count += 1;
  return true;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isValidImageUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('data:image/')) {
    return url.length <= 800_000;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return url.startsWith('/');
  }
}

// ---------- PUBLIC ROUTES ----------

app.get('/api/bootstrap', async (_req, res) => {
  try {
    const data = await getBootstrapData();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message || 'Bootstrap failed' });
  }
});

app.get('/api/suggestions', async (req, res) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const suggestions = await getSuggestions(q);
    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message || 'Suggestions failed' });
  }
});

app.get('/api/professionals', async (req, res) => {
  try {
    const results = await searchProfessionals({
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      occupation: typeof req.query.occupation === 'string' ? req.query.occupation : undefined,
      city: typeof req.query.city === 'string' ? req.query.city : undefined,
      pinCode: typeof req.query.pinCode === 'string' ? req.query.pinCode : undefined,
      verifiedOnly: req.query.verifiedOnly === 'true',
      minRating: req.query.minRating ? Number(req.query.minRating) : undefined,
      sort: typeof req.query.sort === 'string' ? req.query.sort : undefined,
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message || 'Search failed' });
  }
});

app.get('/api/professionals/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid professional ID' });
    }
    const pro = await getProfessionalById(id);
    if (!pro || pro.status !== 'approved') {
      return res.status(404).json({ error: 'Professional not found' });
    }
    res.json(pro);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message || 'Failed to load profile' });
  }
});

app.post('/api/enquiries', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`enquiry:${clientIp}`, 12)) {
      return res.status(429).json({ error: 'Too many requests. Please wait a minute.' });
    }

    const { professionalId, senderName, senderPhone, senderEmail, city, message, websiteUrl } =
      req.body || {};

    // Honeypot check
    if (websiteUrl) {
      return res.status(200).json({ ok: true });
    }

    const proId = Number(professionalId);
    if (!Number.isInteger(proId) || proId <= 0) {
      return res.status(400).json({ error: 'Valid professional is required' });
    }
    if (!senderName || typeof senderName !== 'string' || senderName.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter your name' });
    }
    if (!senderPhone || typeof senderPhone !== 'string' || senderPhone.trim().length < 7) {
      return res.status(400).json({ error: 'Please enter a valid mobile number' });
    }
    if (!message || typeof message !== 'string' || message.trim().length < 5) {
      return res.status(400).json({ error: 'Please enter your requirement details' });
    }

    const [pro] = await db
      .select({ id: professionals.id })
      .from(professionals)
      .where(and(eq(professionals.id, proId), eq(professionals.status, 'approved')))
      .limit(1);

    if (!pro) {
      return res.status(404).json({ error: 'Professional not found' });
    }

    const [created] = await db
      .insert(enquiries)
      .values({
        professionalId: proId,
        customerId: req.dbUser?.id || null,
        senderName: senderName.trim().slice(0, 120),
        senderPhone: senderPhone.trim().slice(0, 30),
        senderEmail: typeof senderEmail === 'string' ? senderEmail.trim().slice(0, 120) : '',
        city: typeof city === 'string' ? city.trim().slice(0, 80) : '',
        message: message.trim().slice(0, 1500),
        status: 'new',
      })
      .returning();

    res.status(201).json(created);
  } catch (error) {
    console.error('Enquiry creation error:', error);
    res.status(500).json({ error: 'Could not send enquiry. Please try again.' });
  }
});

app.post('/api/reports', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`report:${clientIp}`, 6)) {
      return res.status(429).json({ error: 'Too many report requests. Please wait.' });
    }

    const { professionalId, reason, details, websiteUrl } = req.body || {};
    if (websiteUrl) {
      return res.status(200).json({ ok: true });
    }

    const proId = Number(professionalId);
    if (!Number.isInteger(proId) || proId <= 0) {
      return res.status(400).json({ error: 'Invalid professional ID' });
    }
    if (!reason || typeof reason !== 'string' || reason.trim().length < 3) {
      return res.status(400).json({ error: 'Please select a reason' });
    }

    const [created] = await db
      .insert(reports)
      .values({
        professionalId: proId,
        reporterId: req.dbUser?.id || null,
        reason: reason.trim().slice(0, 120),
        details: typeof details === 'string' ? details.trim().slice(0, 1000) : '',
        status: 'open',
      })
      .returning();

    res.status(201).json(created);
  } catch (error) {
    console.error('Report creation error:', error);
    res.status(500).json({ error: 'Could not submit report.' });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`contact:${clientIp}`, 6)) {
      return res.status(429).json({ error: 'Too many submissions. Please wait a minute.' });
    }

    const { name, email, phone, subject, message, websiteUrl } = req.body || {};
    if (websiteUrl) {
      return res.status(200).json({ ok: true });
    }

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ error: 'Name is required' });
    }
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email is required' });
    }
    if (!subject || typeof subject !== 'string' || subject.trim().length < 3) {
      return res.status(400).json({ error: 'Subject is required' });
    }
    if (!message || typeof message !== 'string' || message.trim().length < 5) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const [created] = await db
      .insert(contactMessages)
      .values({
        name: name.trim().slice(0, 120),
        email: email.trim().slice(0, 160),
        phone: typeof phone === 'string' ? phone.trim().slice(0, 30) : '',
        subject: subject.trim().slice(0, 200),
        message: message.trim().slice(0, 2000),
        status: 'unread',
      })
      .returning();

    res.status(201).json(created);
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ error: 'Failed to submit message.' });
  }
});

// ---------- AUTHENTICATED CUSTOMER ROUTES ----------

app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const dashboard = await getUserDashboardData(req.dbUser!.id);
    res.json({
      user: req.dbUser,
      ...dashboard,
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message || 'Failed to load account' });
  }
});

app.patch('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { name, phone, preferredLanguage } = req.body || {};
    const updates: Partial<{ name: string; phone: string; preferredLanguage: string }> = {};

    if (typeof name === 'string' && name.trim()) {
      updates.name = name.trim().slice(0, 120);
    }
    if (typeof phone === 'string') {
      updates.phone = phone.trim().slice(0, 30);
    }
    if (preferredLanguage === 'en' || preferredLanguage === 'hi') {
      updates.preferredLanguage = preferredLanguage;
    }

    const [updated] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, req.dbUser!.id))
      .returning();

    res.json(updated);
  } catch (error) {
    console.error('Profile update failed:', error);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

app.post('/api/favorites/:professionalId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const proId = Number(req.params.professionalId);
    if (!Number.isInteger(proId) || proId <= 0) {
      return res.status(400).json({ error: 'Invalid professional ID' });
    }

    const existing = await db
      .select()
      .from(favorites)
      .where(and(eq(favorites.userId, req.dbUser!.id), eq(favorites.professionalId, proId)))
      .limit(1);

    if (existing.length > 0) {
      await db.delete(favorites).where(eq(favorites.id, existing[0].id));
      return res.json({ saved: false });
    }

    await db.insert(favorites).values({
      userId: req.dbUser!.id,
      professionalId: proId,
    });
    res.json({ saved: true });
  } catch (error) {
    console.error('Favorite toggle error:', error);
    res.status(500).json({ error: 'Could not update saved professionals.' });
  }
});

app.post('/api/recent-searches', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { queryText, categorySlug, city } = req.body || {};
    if (!queryText || typeof queryText !== 'string' || !queryText.trim()) {
      return res.status(200).json({ ok: true });
    }

    await db.insert(recentSearches).values({
      userId: req.dbUser!.id,
      queryText: queryText.trim().slice(0, 120),
      categorySlug: typeof categorySlug === 'string' ? categorySlug.trim().slice(0, 80) : '',
      city: typeof city === 'string' ? city.trim().slice(0, 80) : '',
    });

    res.status(201).json({ ok: true });
  } catch (error) {
    console.error('Recent search save error:', error);
    res.status(500).json({ error: 'Failed to record search.' });
  }
});

app.delete('/api/recent-searches', requireAuth, async (req: AuthRequest, res) => {
  try {
    await db.delete(recentSearches).where(eq(recentSearches.userId, req.dbUser!.id));
    res.json({ ok: true });
  } catch (error) {
    console.error('Recent search clear error:', error);
    res.status(500).json({ error: 'Failed to clear recent searches.' });
  }
});

app.post('/api/professionals/:id/reviews', requireAuth, async (req: AuthRequest, res) => {
  try {
    const proId = Number(req.params.id);
    if (!Number.isInteger(proId) || proId <= 0) {
      return res.status(400).json({ error: 'Invalid professional ID' });
    }

    const rating = Number(req.body?.rating);
    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }
    if (comment.length < 4) {
      return res.status(400).json({ error: 'Please write a brief review comment' });
    }

    const [pro] = await db
      .select()
      .from(professionals)
      .where(and(eq(professionals.id, proId), eq(professionals.status, 'approved')))
      .limit(1);

    if (!pro) {
      return res.status(404).json({ error: 'Professional not found' });
    }

    const [createdReview] = await db
      .insert(reviews)
      .values({
        professionalId: proId,
        customerId: req.dbUser!.id,
        customerName: req.dbUser!.name || req.dbUser!.email.split('@')[0],
        rating,
        comment: comment.slice(0, 1200),
        status: 'published',
      })
      .returning();

    const allPublished = await db
      .select({ rating: reviews.rating })
      .from(reviews)
      .where(and(eq(reviews.professionalId, proId), eq(reviews.status, 'published')));

    const total = allPublished.reduce((sum, r) => sum + r.rating, 0);
    const avg = allPublished.length > 0 ? Number((total / allPublished.length).toFixed(2)) : 0;

    await db
      .update(professionals)
      .set({
        ratingAvg: avg,
        reviewCount: allPublished.length,
        updatedAt: new Date(),
      })
      .where(eq(professionals.id, proId));

    res.status(201).json(createdReview);
  } catch (error) {
    console.error('Review creation error:', error);
    res.status(500).json({ error: 'Failed to submit review.' });
  }
});

// ---------- PROFESSIONAL PORTAL ROUTES ----------

app.post('/api/professionals/register', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body || {};
    const requiredTextFields = [
      ['fullName', 'Full Name'],
      ['mobile', 'Mobile Number'],
      ['email', 'Email Address'],
      ['city', 'City'],
      ['fullAddress', 'Full Address'],
      ['pinCode', 'PIN Code'],
      ['skills', 'Skills'],
      ['serviceDescription', 'Service Description'],
      ['expectedCharges', 'Expected Charges'],
      ['workingHours', 'Working Hours'],
    ] as const;

    for (const [field, label] of requiredTextFields) {
      if (!body[field] || typeof body[field] !== 'string' || !body[field].trim()) {
        return res.status(400).json({ error: `${label} is required` });
      }
    }

    if (!/^\d{6}$/.test(String(body.pinCode).trim())) {
      return res.status(400).json({ error: 'PIN Code must be 6 digits' });
    }

    const occupationId = Number(body.occupationId);
    const categoryId = Number(body.categoryId);
    if (!Number.isInteger(occupationId) || !Number.isInteger(categoryId)) {
      return res.status(400).json({ error: 'Valid Category and Occupation are required' });
    }

    const photoUrl = typeof body.photoUrl === 'string' ? body.photoUrl.trim() : '';
    if (!isValidImageUrl(photoUrl)) {
      return res.status(400).json({ error: 'Invalid profile photo format or size' });
    }

    const experienceYears = Math.max(0, Math.min(65, Number(body.experienceYears) || 1));

    const existing = await db
      .select()
      .from(professionals)
      .where(eq(professionals.userId, req.dbUser!.id))
      .limit(1);

    const payload = {
      fullName: String(body.fullName).trim().slice(0, 120),
      photoUrl,
      occupationId,
      categoryId,
      mobile: String(body.mobile).trim().slice(0, 30),
      whatsapp: String(body.whatsapp || body.mobile).trim().slice(0, 30),
      email: String(body.email).trim().slice(0, 160),
      city: String(body.city).trim().slice(0, 80),
      locality: typeof body.locality === 'string' ? body.locality.trim().slice(0, 120) : '',
      fullAddress: String(body.fullAddress).trim().slice(0, 400),
      pinCode: String(body.pinCode).trim(),
      experienceYears,
      skills: String(body.skills).trim().slice(0, 400),
      qualification:
        typeof body.qualification === 'string' ? body.qualification.trim().slice(0, 200) : '',
      serviceDescription: String(body.serviceDescription).trim().slice(0, 2000),
      expectedCharges: String(body.expectedCharges).trim().slice(0, 120),
      workingHours: String(body.workingHours).trim().slice(0, 120),
      updatedAt: new Date(),
    };

    let savedPro;
    if (existing.length > 0) {
      const [updated] = await db
        .update(professionals)
        .set(payload)
        .where(eq(professionals.id, existing[0].id))
        .returning();
      savedPro = updated;
    } else {
      const [inserted] = await db
        .insert(professionals)
        .values({
          ...payload,
          userId: req.dbUser!.id,
          status: 'pending',
          isVerified: false,
        })
        .returning();
      savedPro = inserted;

      if (req.dbUser!.role === 'customer') {
        await db
          .update(users)
          .set({ role: 'professional', name: payload.fullName })
          .where(eq(users.id, req.dbUser!.id));
      }
    }

    res.status(existing.length > 0 ? 200 : 201).json(savedPro);
  } catch (error) {
    console.error('Professional registration error:', error);
    res.status(500).json({ error: 'Failed to save professional profile.' });
  }
});

app.get('/api/professional/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const [pro] = await db
      .select()
      .from(professionals)
      .where(eq(professionals.userId, req.dbUser!.id))
      .limit(1);

    if (!pro) {
      return res.json({ profile: null, enquiries: [], reviews: [] });
    }

    const [proEnquiries, proReviews] = await Promise.all([
      db
        .select()
        .from(enquiries)
        .where(eq(enquiries.professionalId, pro.id))
        .orderBy(desc(enquiries.createdAt)),
      db
        .select()
        .from(reviews)
        .where(eq(reviews.professionalId, pro.id))
        .orderBy(desc(reviews.createdAt)),
    ]);

    res.json({ profile: pro, enquiries: proEnquiries, reviews: proReviews });
  } catch (error) {
    console.error('Professional dashboard error:', error);
    res.status(500).json({ error: 'Failed to load professional dashboard.' });
  }
});

app.patch('/api/professional/enquiries/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const enquiryId = Number(req.params.id);
    const status = req.body?.status;
    if (!['new', 'contacted', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const [pro] = await db
      .select({ id: professionals.id })
      .from(professionals)
      .where(eq(professionals.userId, req.dbUser!.id))
      .limit(1);

    if (!pro) {
      return res.status(403).json({ error: 'Professional profile required' });
    }

    const [updated] = await db
      .update(enquiries)
      .set({ status })
      .where(and(eq(enquiries.id, enquiryId), eq(enquiries.professionalId, pro.id)))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: 'Enquiry not found' });
    }

    res.json(updated);
  } catch (error) {
    console.error('Enquiry status error:', error);
    res.status(500).json({ error: 'Failed to update enquiry status.' });
  }
});

// ---------- ADMIN DASHBOARD ROUTES ----------

app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
  try {
    const overview = await getAdminOverview();
    res.json(overview);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message || 'Overview failed' });
  }
});

app.get('/api/admin/professionals', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: professionals.id,
        fullName: professionals.fullName,
        city: professionals.city,
        locality: professionals.locality,
        pinCode: professionals.pinCode,
        mobile: professionals.mobile,
        email: professionals.email,
        experienceYears: professionals.experienceYears,
        expectedCharges: professionals.expectedCharges,
        status: professionals.status,
        isVerified: professionals.isVerified,
        isFeatured: professionals.isFeatured,
        ratingAvg: professionals.ratingAvg,
        reviewCount: professionals.reviewCount,
        createdAt: professionals.createdAt,
        occupationNameEn: occupations.nameEn,
        categoryNameEn: categories.nameEn,
      })
      .from(professionals)
      .innerJoin(occupations, eq(professionals.occupationId, occupations.id))
      .innerJoin(categories, eq(professionals.categoryId, categories.id))
      .orderBy(desc(professionals.createdAt));
    res.json(rows);
  } catch (error) {
    console.error('Admin pros fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch professionals.' });
  }
});

app.patch('/api/admin/professionals/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid ID' });
    }

    const { status, isVerified, isFeatured } = req.body || {};
    const updates: Partial<{
      status: string;
      isVerified: boolean;
      isFeatured: boolean;
      updatedAt: Date;
    }> = { updatedAt: new Date() };

    if (['pending', 'approved', 'rejected', 'suspended'].includes(status)) {
      updates.status = status;
    }
    if (typeof isVerified === 'boolean') {
      updates.isVerified = isVerified;
    }
    if (typeof isFeatured === 'boolean') {
      updates.isFeatured = isFeatured;
    }

    const [updated] = await db
      .update(professionals)
      .set(updates)
      .where(eq(professionals.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: 'Professional not found' });
    res.json(updated);
  } catch (error) {
    console.error('Admin pro update error:', error);
    res.status(500).json({ error: 'Failed to update professional.' });
  }
});

app.delete('/api/admin/professionals/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(professionals).where(eq(professionals.id, id));
    res.json({ ok: true });
  } catch (error) {
    console.error('Admin pro delete error:', error);
    res.status(500).json({ error: 'Failed to delete professional.' });
  }
});

app.get('/api/admin/users', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(users).orderBy(desc(users.createdAt));
    res.json(rows);
  } catch (error) {
    console.error('Admin users fetch error:', error);
    res.status(500).json({ error: 'Failed to load users.' });
  }
});

app.patch('/api/admin/users/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { role, isActive } = req.body || {};
    const updates: Partial<{ role: string; isActive: boolean }> = {};
    if (['customer', 'professional', 'admin'].includes(role)) {
      updates.role = role;
    }
    if (typeof isActive === 'boolean') {
      updates.isActive = isActive;
    }
    const [updated] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    res.json(updated);
  } catch (error) {
    console.error('Admin user update error:', error);
    res.status(500).json({ error: 'Failed to update user.' });
  }
});

app.post('/api/admin/categories', requireAdmin, async (req, res) => {
  try {
    const { code, nameEn, nameHi, descriptionEn, descriptionHi, icon } = req.body || {};
    if (!nameEn || !nameHi) {
      return res.status(400).json({ error: 'English and Hindi names are required' });
    }
    const slug = `${slugify(nameEn)}-${Date.now().toString(36).slice(-4)}`;
    const [created] = await db
      .insert(categories)
      .values({
        code: String(code || 'X').trim().slice(0, 6),
        slug,
        nameEn: String(nameEn).trim(),
        nameHi: String(nameHi).trim(),
        descriptionEn: String(descriptionEn || '').trim(),
        descriptionHi: String(descriptionHi || '').trim(),
        icon: String(icon || 'Briefcase').trim(),
        sortOrder: 99,
      })
      .returning();
    res.status(201).json(created);
  } catch (error) {
    console.error('Category create error:', error);
    res.status(500).json({ error: 'Failed to create category.' });
  }
});

app.patch('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { code, nameEn, nameHi, descriptionEn, descriptionHi } = req.body || {};
    const [updated] = await db
      .update(categories)
      .set({
        ...(code ? { code: String(code).trim() } : {}),
        ...(nameEn ? { nameEn: String(nameEn).trim() } : {}),
        ...(nameHi ? { nameHi: String(nameHi).trim() } : {}),
        ...(typeof descriptionEn === 'string' ? { descriptionEn } : {}),
        ...(typeof descriptionHi === 'string' ? { descriptionHi } : {}),
      })
      .where(eq(categories.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error('Category update error:', error);
    res.status(500).json({ error: 'Failed to update category.' });
  }
});

app.delete('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(categories).where(eq(categories.id, id));
    res.json({ ok: true });
  } catch (error) {
    console.error('Category delete error:', error);
    res.status(500).json({ error: 'Cannot delete category with active professionals.' });
  }
});

app.post('/api/admin/occupations', requireAdmin, async (req, res) => {
  try {
    const { categoryId, nameEn, nameHi, keywords, isPopular } = req.body || {};
    if (!categoryId || !nameEn || !nameHi) {
      return res.status(400).json({ error: 'Category, English name, and Hindi name are required' });
    }
    const slug = `${slugify(nameEn)}-${Date.now().toString(36).slice(-4)}`;
    const [created] = await db
      .insert(occupations)
      .values({
        categoryId: Number(categoryId),
        slug,
        nameEn: String(nameEn).trim(),
        nameHi: String(nameHi).trim(),
        keywords: String(keywords || '').trim(),
        isPopular: Boolean(isPopular),
      })
      .returning();
    res.status(201).json(created);
  } catch (error) {
    console.error('Occupation create error:', error);
    res.status(500).json({ error: 'Failed to add occupation.' });
  }
});

app.patch('/api/admin/occupations/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { nameEn, nameHi, keywords, isPopular, categoryId } = req.body || {};
    const [updated] = await db
      .update(occupations)
      .set({
        ...(nameEn ? { nameEn: String(nameEn).trim() } : {}),
        ...(nameHi ? { nameHi: String(nameHi).trim() } : {}),
        ...(typeof keywords === 'string' ? { keywords } : {}),
        ...(typeof isPopular === 'boolean' ? { isPopular } : {}),
        ...(categoryId ? { categoryId: Number(categoryId) } : {}),
      })
      .where(eq(occupations.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error('Occupation update error:', error);
    res.status(500).json({ error: 'Failed to update occupation.' });
  }
});

app.delete('/api/admin/occupations/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(occupations).where(eq(occupations.id, id));
    res.json({ ok: true });
  } catch (error) {
    console.error('Occupation delete error:', error);
    res.status(500).json({ error: 'Cannot delete occupation linked to existing professionals.' });
  }
});

app.get('/api/admin/reviews', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: reviews.id,
        professionalId: reviews.professionalId,
        professionalName: professionals.fullName,
        customerName: reviews.customerName,
        rating: reviews.rating,
        comment: reviews.comment,
        status: reviews.status,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .innerJoin(professionals, eq(reviews.professionalId, professionals.id))
      .orderBy(desc(reviews.createdAt));
    res.json(rows);
  } catch (error) {
    console.error('Admin reviews error:', error);
    res.status(500).json({ error: 'Failed to load reviews.' });
  }
});

app.patch('/api/admin/reviews/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = req.body?.status;
    if (!['published', 'hidden'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const [updated] = await db
      .update(reviews)
      .set({ status })
      .where(eq(reviews.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error('Admin review update error:', error);
    res.status(500).json({ error: 'Failed to update review.' });
  }
});

app.delete('/api/admin/reviews/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(reviews).where(eq(reviews.id, id));
    res.json({ ok: true });
  } catch (error) {
    console.error('Admin review delete error:', error);
    res.status(500).json({ error: 'Failed to delete review.' });
  }
});

app.get('/api/admin/enquiries', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: enquiries.id,
        professionalName: professionals.fullName,
        senderName: enquiries.senderName,
        senderPhone: enquiries.senderPhone,
        city: enquiries.city,
        message: enquiries.message,
        status: enquiries.status,
        createdAt: enquiries.createdAt,
      })
      .from(enquiries)
      .innerJoin(professionals, eq(enquiries.professionalId, professionals.id))
      .orderBy(desc(enquiries.createdAt));
    res.json(rows);
  } catch (error) {
    console.error('Admin enquiries error:', error);
    res.status(500).json({ error: 'Failed to load enquiries.' });
  }
});

app.get('/api/admin/reports', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: reports.id,
        professionalId: reports.professionalId,
        professionalName: professionals.fullName,
        reason: reports.reason,
        details: reports.details,
        status: reports.status,
        createdAt: reports.createdAt,
      })
      .from(reports)
      .innerJoin(professionals, eq(reports.professionalId, professionals.id))
      .orderBy(desc(reports.createdAt));
    res.json(rows);
  } catch (error) {
    console.error('Admin reports error:', error);
    res.status(500).json({ error: 'Failed to load reports.' });
  }
});

app.patch('/api/admin/reports/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = req.body?.status;
    if (!['open', 'reviewed', 'dismissed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const [updated] = await db
      .update(reports)
      .set({ status })
      .where(eq(reports.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error('Admin report update error:', error);
    res.status(500).json({ error: 'Failed to update report.' });
  }
});

app.get('/api/admin/contact-messages', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt));
    res.json(rows);
  } catch (error) {
    console.error('Admin contact messages error:', error);
    res.status(500).json({ error: 'Failed to load contact messages.' });
  }
});

app.patch('/api/admin/contact-messages/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = req.body?.status === 'resolved' ? 'resolved' : 'unread';
    const [updated] = await db
      .update(contactMessages)
      .set({ status })
      .where(eq(contactMessages.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error('Admin contact message update error:', error);
    res.status(500).json({ error: 'Failed to update message.' });
  }
});

app.put('/api/admin/content', requireAdmin, async (req, res) => {
  try {
    const { key, valueEn, valueHi } = req.body || {};
    if (!key || !valueEn || !valueHi) {
      return res.status(400).json({ error: 'Key, English value, and Hindi value are required' });
    }
    const [updated] = await db
      .insert(siteContent)
      .values({
        key: String(key).trim(),
        valueEn: String(valueEn).trim(),
        valueHi: String(valueHi).trim(),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: siteContent.key,
        set: {
          valueEn: String(valueEn).trim(),
          valueHi: String(valueHi).trim(),
          updatedAt: new Date(),
        },
      })
      .returning();
    res.json(updated);
  } catch (error) {
    console.error('Admin content update error:', error);
    res.status(500).json({ error: 'Failed to update site content.' });
  }
});

app.get('/api/admin/ads', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(advertisements).orderBy(desc(advertisements.id));
    res.json(rows);
  } catch (error) {
    console.error('Admin ads fetch error:', error);
    res.status(500).json({ error: 'Failed to load advertisements.' });
  }
});

app.post('/api/admin/ads', requireAdmin, async (req, res) => {
  try {
    const { titleEn, titleHi, subtitleEn, subtitleHi, placement, targetUrl } = req.body || {};
    if (!titleEn || !titleHi || !subtitleEn || !subtitleHi) {
      return res.status(400).json({ error: 'All bilingual fields are required' });
    }
    const [created] = await db
      .insert(advertisements)
      .values({
        titleEn: String(titleEn).trim(),
        titleHi: String(titleHi).trim(),
        subtitleEn: String(subtitleEn).trim(),
        subtitleHi: String(subtitleHi).trim(),
        placement: String(placement || 'homepage_banner').trim(),
        targetUrl: String(targetUrl || '/find').trim(),
        isActive: true,
      })
      .returning();
    res.status(201).json(created);
  } catch (error) {
    console.error('Admin ad create error:', error);
    res.status(500).json({ error: 'Failed to create advertisement.' });
  }
});

app.patch('/api/admin/ads/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const isActive = Boolean(req.body?.isActive);
    const [updated] = await db
      .update(advertisements)
      .set({ isActive })
      .where(eq(advertisements.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error('Admin ad toggle error:', error);
    res.status(500).json({ error: 'Failed to update advertisement.' });
  }
});

app.delete('/api/admin/ads/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(advertisements).where(eq(advertisements.id, id));
    res.json({ ok: true });
  } catch (error) {
    console.error('Admin ad delete error:', error);
    res.status(500).json({ error: 'Failed to delete advertisement.' });
  }
});

// ---------- VITE / STATIC FRONTEND SERVING ----------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OURHELPS.COM server listening on port ${PORT}`);
  });
}

startServer();
