import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { getCollections, getNextSequence } from './src/db/index.js';
import {
  getAdminOverview,
  getBootstrapData,
  getProfessionalById,
  getSuggestions,
  getUserDashboardData,
  searchProfessionals,
} from './src/db/queries.js';
import { ensureSeeded } from './src/db/seed.js';
import { hashPassword, signAuthToken, verifyPassword } from './src/lib/auth.js';
import {
  AuthRequest,
  optionalAuth,
  requireAdmin,
  requireAuth,
} from './src/middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '6mb' }));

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

function isValidVideoUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('data:video/')) {
    return url.length <= 4_500_000;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return url.startsWith('/');
  }
}

function setSessionCookie(res: express.Response, token: string) {
  res.cookie('ourhelps_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function toPublicUser(u: {
  id: number;
  uid: string;
  email: string;
  name: string;
  phone: string;
  city?: string;
  role: 'customer' | 'professional' | 'admin';
  preferredLanguage: 'en' | 'hi';
  isActive: boolean;
}) {
  return {
    id: u.id,
    uid: u.uid,
    email: u.email,
    name: u.name,
    phone: u.phone,
    city: u.city || '',
    role: u.role,
    preferredLanguage: u.preferredLanguage,
    isActive: u.isActive,
  };
}

// ---------- SELF-WRITTEN AUTH ROUTES ----------

app.post('/api/auth/signup', async (req, res) => {
  try {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`signup:${clientIp}`, 15)) {
      return res.status(429).json({ error: 'Too many signup attempts. Please wait a minute.' });
    }

    await ensureSeeded();
    const {
      name,
      email,
      phone,
      city,
      password,
      accountType,
      preferredLanguage,
    } = req.body || {};

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ error: 'Full name (at least 2 characters) is required.' });
    }
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const cols = await getCollections();
    const existing = await cols.users.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({
        error: 'An account with this email already exists. Please sign in instead.',
      });
    }

    const userId = await getNextSequence('users');
    const role: 'customer' | 'professional' =
      accountType === 'professional' ? 'professional' : 'customer';

    const newUser = {
      id: userId,
      uid: `user-${userId}`,
      email: cleanEmail,
      passwordHash: hashPassword(password),
      name: name.trim().slice(0, 120),
      phone: typeof phone === 'string' ? phone.trim().slice(0, 30) : '',
      city: typeof city === 'string' ? city.trim().slice(0, 80) : '',
      role,
      preferredLanguage: (preferredLanguage === 'hi' ? 'hi' : 'en') as 'en' | 'hi',
      isActive: true,
      createdAt: new Date(),
    };

    await cols.users.insertOne(newUser);
    const token = signAuthToken(newUser);
    setSessionCookie(res, token);

    res.status(201).json({
      token,
      user: toPublicUser(newUser),
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Could not create account. Please try again.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`login:${clientIp}`, 25)) {
      return res.status(429).json({ error: 'Too many login attempts. Please wait a minute.' });
    }

    await ensureSeeded();
    const { identifier, email, password } = req.body || {};
    const rawId = String(identifier || email || '').trim();

    if (!rawId || !password || typeof password !== 'string') {
      return res.status(400).json({ error: 'Email/phone and password are required.' });
    }

    const cols = await getCollections();
    const lowerId = rawId.toLowerCase();
    const user = await cols.users.findOne({
      $or: [{ email: lowerId }, { phone: rawId }],
    });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email/phone or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: 'This account has been suspended.' });
    }

    const token = signAuthToken(user);
    setSessionCookie(res, token);

    res.json({
      token,
      user: toPublicUser(user),
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('ourhelps_token', { path: '/' });
  res.json({ ok: true });
});

// ---------- PUBLIC ROUTES ----------

app.get('/api/health', async (_req, res) => {
  try {
    const cols = await getCollections();
    await cols.categories.findOne({}, { projection: { _id: 1 } });
    res.json({ ok: true, server: 'up', database: 'connected' });
  } catch (error) {
    res.status(503).json({
      ok: false,
      server: 'up',
      database: 'disconnected',
      error: (error as Error).message || 'Database connection failed',
    });
  }
});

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
      featuredOnly: req.query.featuredOnly === 'true',
      minRating: req.query.minRating ? Number(req.query.minRating) : undefined,
      minExperience: req.query.minExperience ? Number(req.query.minExperience) : undefined,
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

    const cols = await getCollections();
    const pro = await cols.professionals.findOne({ id: proId, status: 'approved' });
    if (!pro) {
      return res.status(404).json({ error: 'Professional not found' });
    }

    const enqId = await getNextSequence('enquiries');
    const created = {
      id: enqId,
      professionalId: proId,
      customerId: req.dbUser?.id || null,
      senderName: senderName.trim().slice(0, 120),
      senderPhone: senderPhone.trim().slice(0, 30),
      senderEmail: typeof senderEmail === 'string' ? senderEmail.trim().slice(0, 120) : '',
      city: typeof city === 'string' ? city.trim().slice(0, 80) : '',
      message: message.trim().slice(0, 1500),
      status: 'new' as const,
      createdAt: new Date(),
    };

    await cols.enquiries.insertOne(created);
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

    const cols = await getCollections();
    const repId = await getNextSequence('reports');
    const created = {
      id: repId,
      professionalId: proId,
      reporterId: req.dbUser?.id || null,
      reason: reason.trim().slice(0, 120),
      details: typeof details === 'string' ? details.trim().slice(0, 1000) : '',
      status: 'open' as const,
      createdAt: new Date(),
    };

    await cols.reports.insertOne(created);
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

    const cols = await getCollections();
    const contactId = await getNextSequence('contactMessages');
    const created = {
      id: contactId,
      name: name.trim().slice(0, 120),
      email: email.trim().slice(0, 160),
      phone: typeof phone === 'string' ? phone.trim().slice(0, 30) : '',
      subject: subject.trim().slice(0, 200),
      message: message.trim().slice(0, 2000),
      status: 'unread' as const,
      createdAt: new Date(),
    };

    await cols.contactMessages.insertOne(created);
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
    const { name, phone, city, preferredLanguage } = req.body || {};
    const updates: Record<string, unknown> = {};

    if (typeof name === 'string' && name.trim()) {
      updates.name = name.trim().slice(0, 120);
    }
    if (typeof phone === 'string') {
      updates.phone = phone.trim().slice(0, 30);
    }
    if (typeof city === 'string') {
      updates.city = city.trim().slice(0, 80);
    }
    if (preferredLanguage === 'en' || preferredLanguage === 'hi') {
      updates.preferredLanguage = preferredLanguage;
    }

    const cols = await getCollections();
    const updated = await cols.users.findOneAndUpdate(
      { id: req.dbUser!.id },
      { $set: updates },
      { returnDocument: 'after' }
    );

    if (!updated) return res.status(404).json({ error: 'User not found' });
    res.json(toPublicUser(updated));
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

    const cols = await getCollections();
    const existing = await cols.favorites.findOne({
      userId: req.dbUser!.id,
      professionalId: proId,
    });

    if (existing) {
      await cols.favorites.deleteOne({ id: existing.id });
      return res.json({ saved: false });
    }

    const favId = await getNextSequence('favorites');
    await cols.favorites.insertOne({
      id: favId,
      userId: req.dbUser!.id,
      professionalId: proId,
      createdAt: new Date(),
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

    const cols = await getCollections();
    const searchId = await getNextSequence('recentSearches');
    await cols.recentSearches.insertOne({
      id: searchId,
      userId: req.dbUser!.id,
      queryText: queryText.trim().slice(0, 120),
      categorySlug: typeof categorySlug === 'string' ? categorySlug.trim().slice(0, 80) : '',
      city: typeof city === 'string' ? city.trim().slice(0, 80) : '',
      createdAt: new Date(),
    });

    res.status(201).json({ ok: true });
  } catch (error) {
    console.error('Recent search save error:', error);
    res.status(500).json({ error: 'Failed to record search.' });
  }
});

app.delete('/api/recent-searches', requireAuth, async (req: AuthRequest, res) => {
  try {
    const cols = await getCollections();
    await cols.recentSearches.deleteMany({ userId: req.dbUser!.id });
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

    const cols = await getCollections();
    const pro = await cols.professionals.findOne({ id: proId, status: 'approved' });
    if (!pro) {
      return res.status(404).json({ error: 'Professional not found' });
    }

    const reviewId = await getNextSequence('reviews');
    const createdReview = {
      id: reviewId,
      professionalId: proId,
      customerId: req.dbUser!.id,
      customerName: req.dbUser!.name || req.dbUser!.email.split('@')[0],
      rating,
      comment: comment.slice(0, 1200),
      status: 'published' as const,
      createdAt: new Date(),
    };
    await cols.reviews.insertOne(createdReview);

    const allPublished = await cols.reviews
      .find({ professionalId: proId, status: 'published' })
      .toArray();
    const total = allPublished.reduce((sum, r) => sum + r.rating, 0);
    const avg = allPublished.length > 0 ? Number((total / allPublished.length).toFixed(2)) : 0;

    await cols.professionals.updateOne(
      { id: proId },
      {
        $set: {
          ratingAvg: avg,
          reviewCount: allPublished.length,
          updatedAt: new Date(),
        },
      }
    );

    res.status(201).json(createdReview);
  } catch (error) {
    console.error('Review creation error:', error);
    res.status(500).json({ error: 'Failed to submit review.' });
  }
});

// ---------- PROFESSIONAL PORTAL ROUTES ----------

// Supports both authenticated users updating/creating their pro profile AND
// direct combined signup + provider registration if `password` is supplied while unauthenticated.
app.post('/api/professionals/register', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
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

    const cols = await getCollections();
    let activeUser = req.dbUser;
    let issuedToken: string | undefined;

    // Combined signup + registration for new providers
    if (!activeUser) {
      const cleanEmail = String(body.email).trim().toLowerCase();
      const password = typeof body.password === 'string' ? body.password : '';
      if (!password || password.length < 6) {
        return res.status(401).json({
          error: 'Please sign in or provide a password (min 6 chars) to create your provider account.',
        });
      }
      const existingUser = await cols.users.findOne({ email: cleanEmail });
      if (existingUser) {
        return res.status(409).json({
          error: 'An account with this email already exists. Please sign in first to edit your profile.',
        });
      }
      const newUserId = await getNextSequence('users');
      const createdUser = {
        id: newUserId,
        uid: `user-${newUserId}`,
        email: cleanEmail,
        passwordHash: hashPassword(password),
        name: String(body.fullName).trim().slice(0, 120),
        phone: String(body.mobile).trim().slice(0, 30),
        city: String(body.city).trim().slice(0, 80),
        role: 'professional' as const,
        preferredLanguage: 'en' as const,
        isActive: true,
        createdAt: new Date(),
      };
      await cols.users.insertOne(createdUser);
      activeUser = toPublicUser(createdUser);
      issuedToken = signAuthToken(createdUser);
      setSessionCookie(res, issuedToken);
    }

    const experienceYears = Math.max(0, Math.min(65, Number(body.experienceYears) || 1));

    const existingPro = await cols.professionals.findOne({ userId: activeUser.id });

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
      serviceModes:
        typeof body.serviceModes === 'string' && body.serviceModes.trim()
          ? body.serviceModes.trim().slice(0, 120)
          : 'On-Site / Home Visit',
      languagesSpoken:
        typeof body.languagesSpoken === 'string' && body.languagesSpoken.trim()
          ? body.languagesSpoken.trim().slice(0, 120)
          : 'Hindi, English',
      isAvailable: typeof body.isAvailable === 'boolean' ? body.isAvailable : true,
      updatedAt: new Date(),
    };

    let savedPro;
    if (existingPro) {
      savedPro = await cols.professionals.findOneAndUpdate(
        { id: existingPro.id },
        { $set: payload },
        { returnDocument: 'after' }
      );
    } else {
      const proId = await getNextSequence('professionals');
      const newPro = {
        id: proId,
        ...payload,
        userId: activeUser.id,
        status: 'pending' as const,
        isVerified: false,
        isFeatured: false,
        ratingAvg: 0,
        reviewCount: 0,
        createdAt: new Date(),
      };
      await cols.professionals.insertOne(newPro);
      savedPro = newPro;

      if (activeUser.role === 'customer') {
        await cols.users.updateOne(
          { id: activeUser.id },
          { $set: { role: 'professional', name: payload.fullName } }
        );
      }
    }

    res.status(existingPro ? 200 : 201).json({
      profile: savedPro,
      ...(issuedToken ? { token: issuedToken, user: activeUser } : {}),
    });
  } catch (error) {
    console.error('Professional registration error:', error);
    res.status(500).json({ error: 'Failed to save professional profile.' });
  }
});

app.get('/api/professional/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const cols = await getCollections();
    const pro = await cols.professionals.findOne({ userId: req.dbUser!.id });

    if (!pro) {
      return res.json({ profile: null, enquiries: [], reviews: [] });
    }

    const [occ, cat, proEnquiries, proReviews] = await Promise.all([
      cols.occupations.findOne({ id: pro.occupationId }),
      cols.categories.findOne({ id: pro.categoryId }),
      cols.enquiries.find({ professionalId: pro.id }).sort({ createdAt: -1 }).toArray(),
      cols.reviews.find({ professionalId: pro.id }).sort({ createdAt: -1 }).toArray(),
    ]);

    const { _id, ...cleanPro } = pro;
    res.json({
      profile: {
        ...cleanPro,
        occupationNameEn: occ?.nameEn || '',
        occupationNameHi: occ?.nameHi || '',
        categoryNameEn: cat?.nameEn || '',
        categoryNameHi: cat?.nameHi || '',
      },
      enquiries: proEnquiries.map(({ _id: eId, ...e }) => e),
      reviews: proReviews.map(({ _id: rId, ...r }) => r),
    });
  } catch (error) {
    console.error('Professional dashboard error:', error);
    res.status(500).json({ error: 'Failed to load professional dashboard.' });
  }
});

app.patch('/api/professional/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const cols = await getCollections();
    const pro = await cols.professionals.findOne({ userId: req.dbUser!.id });
    if (!pro) {
      return res.status(404).json({ error: 'Professional profile not found' });
    }

    const body = req.body || {};
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof body.isAvailable === 'boolean') updates.isAvailable = body.isAvailable;
    if (typeof body.workingHours === 'string' && body.workingHours.trim()) {
      updates.workingHours = body.workingHours.trim().slice(0, 120);
    }
    if (typeof body.expectedCharges === 'string' && body.expectedCharges.trim()) {
      updates.expectedCharges = body.expectedCharges.trim().slice(0, 120);
    }
    if (typeof body.serviceModes === 'string' && body.serviceModes.trim()) {
      updates.serviceModes = body.serviceModes.trim().slice(0, 120);
    }
    if (typeof body.skills === 'string' && body.skills.trim()) {
      updates.skills = body.skills.trim().slice(0, 400);
    }
    if (typeof body.serviceDescription === 'string' && body.serviceDescription.trim()) {
      updates.serviceDescription = body.serviceDescription.trim().slice(0, 2000);
    }

    const updated = await cols.professionals.findOneAndUpdate(
      { id: pro.id },
      { $set: updates },
      { returnDocument: 'after' }
    );
    res.json(updated);
  } catch (error) {
    console.error('Professional self-update error:', error);
    res.status(500).json({ error: 'Failed to update settings.' });
  }
});

app.patch('/api/professional/enquiries/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const enquiryId = Number(req.params.id);
    const status = req.body?.status;
    if (!['new', 'contacted', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const cols = await getCollections();
    const pro = await cols.professionals.findOne({ userId: req.dbUser!.id });
    if (!pro) {
      return res.status(403).json({ error: 'Professional profile required' });
    }

    const updated = await cols.enquiries.findOneAndUpdate(
      { id: enquiryId, professionalId: pro.id },
      { $set: { status } },
      { returnDocument: 'after' }
    );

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
    const cols = await getCollections();
    const [allPros, allOccs, allCats] = await Promise.all([
      cols.professionals.find({}).sort({ createdAt: -1 }).toArray(),
      cols.occupations.find({}).toArray(),
      cols.categories.find({}).toArray(),
    ]);

    const occMap = new Map(allOccs.map((o) => [o.id, o]));
    const catMap = new Map(allCats.map((c) => [c.id, c]));

    const rows = allPros.map(({ _id, ...p }) => ({
      ...p,
      occupationNameEn: occMap.get(p.occupationId)?.nameEn || '',
      occupationNameHi: occMap.get(p.occupationId)?.nameHi || '',
      categoryNameEn: catMap.get(p.categoryId)?.nameEn || '',
      categoryNameHi: catMap.get(p.categoryId)?.nameHi || '',
    }));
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
    const updates: Record<string, unknown> = { updatedAt: new Date() };

    if (['pending', 'approved', 'rejected', 'suspended'].includes(status)) {
      updates.status = status;
    }
    if (typeof isVerified === 'boolean') {
      updates.isVerified = isVerified;
    }
    if (typeof isFeatured === 'boolean') {
      updates.isFeatured = isFeatured;
    }

    const cols = await getCollections();
    const updated = await cols.professionals.findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: 'after' }
    );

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
    const cols = await getCollections();
    await cols.professionals.deleteOne({ id });
    await Promise.all([
      cols.reviews.deleteMany({ professionalId: id }),
      cols.enquiries.deleteMany({ professionalId: id }),
      cols.favorites.deleteMany({ professionalId: id }),
      cols.reports.deleteMany({ professionalId: id }),
    ]);
    res.json({ ok: true });
  } catch (error) {
    console.error('Admin pro delete error:', error);
    res.status(500).json({ error: 'Failed to delete professional.' });
  }
});

app.get('/api/admin/users', requireAdmin, async (_req, res) => {
  try {
    const cols = await getCollections();
    const rows = await cols.users.find({}).sort({ createdAt: -1 }).toArray();
    res.json(
      rows.map(({ _id, passwordHash, ...safe }) => safe)
    );
  } catch (error) {
    console.error('Admin users fetch error:', error);
    res.status(500).json({ error: 'Failed to load users.' });
  }
});

app.patch('/api/admin/users/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { role, isActive } = req.body || {};
    const updates: Record<string, unknown> = {};
    if (['customer', 'professional', 'admin'].includes(role)) {
      updates.role = role;
    }
    if (typeof isActive === 'boolean') {
      updates.isActive = isActive;
    }
    const cols = await getCollections();
    const updated = await cols.users.findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: 'after' }
    );
    if (!updated) return res.status(404).json({ error: 'User not found' });
    const { _id, passwordHash, ...safe } = updated;
    res.json(safe);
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
    const cols = await getCollections();
    const id = await getNextSequence('categories');
    const slug = `${slugify(nameEn)}-${Date.now().toString(36).slice(-4)}`;
    const created = {
      id,
      code: String(code || 'X').trim().slice(0, 6),
      slug,
      nameEn: String(nameEn).trim(),
      nameHi: String(nameHi).trim(),
      descriptionEn: String(descriptionEn || '').trim(),
      descriptionHi: String(descriptionHi || '').trim(),
      icon: String(icon || 'Briefcase').trim(),
      sortOrder: 99,
      createdAt: new Date(),
    };
    await cols.categories.insertOne(created);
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
    const updates: Record<string, unknown> = {};
    if (code) updates.code = String(code).trim();
    if (nameEn) updates.nameEn = String(nameEn).trim();
    if (nameHi) updates.nameHi = String(nameHi).trim();
    if (typeof descriptionEn === 'string') updates.descriptionEn = descriptionEn;
    if (typeof descriptionHi === 'string') updates.descriptionHi = descriptionHi;

    const cols = await getCollections();
    const updated = await cols.categories.findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: 'after' }
    );
    res.json(updated);
  } catch (error) {
    console.error('Category update error:', error);
    res.status(500).json({ error: 'Failed to update category.' });
  }
});

app.delete('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const cols = await getCollections();
    const linkedPros = await cols.professionals.countDocuments({ categoryId: id });
    if (linkedPros > 0) {
      return res
        .status(400)
        .json({ error: 'Cannot delete category with active professionals.' });
    }
    await cols.categories.deleteOne({ id });
    await cols.occupations.deleteMany({ categoryId: id });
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
    const cols = await getCollections();
    const id = await getNextSequence('occupations');
    const slug = `${slugify(nameEn)}-${Date.now().toString(36).slice(-4)}`;
    const created = {
      id,
      categoryId: Number(categoryId),
      slug,
      nameEn: String(nameEn).trim(),
      nameHi: String(nameHi).trim(),
      keywords: String(keywords || '').trim(),
      isPopular: Boolean(isPopular),
      createdAt: new Date(),
    };
    await cols.occupations.insertOne(created);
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
    const updates: Record<string, unknown> = {};
    if (nameEn) updates.nameEn = String(nameEn).trim();
    if (nameHi) updates.nameHi = String(nameHi).trim();
    if (typeof keywords === 'string') updates.keywords = keywords;
    if (typeof isPopular === 'boolean') updates.isPopular = isPopular;
    if (categoryId) updates.categoryId = Number(categoryId);

    const cols = await getCollections();
    const updated = await cols.occupations.findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: 'after' }
    );
    res.json(updated);
  } catch (error) {
    console.error('Occupation update error:', error);
    res.status(500).json({ error: 'Failed to update occupation.' });
  }
});

app.delete('/api/admin/occupations/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const cols = await getCollections();
    const linkedPros = await cols.professionals.countDocuments({ occupationId: id });
    if (linkedPros > 0) {
      return res
        .status(400)
        .json({ error: 'Cannot delete occupation linked to existing professionals.' });
    }
    await cols.occupations.deleteOne({ id });
    res.json({ ok: true });
  } catch (error) {
    console.error('Occupation delete error:', error);
    res.status(500).json({ error: 'Cannot delete occupation linked to existing professionals.' });
  }
});

app.get('/api/admin/reviews', requireAdmin, async (_req, res) => {
  try {
    const cols = await getCollections();
    const [allReviews, allPros] = await Promise.all([
      cols.reviews.find({}).sort({ createdAt: -1 }).toArray(),
      cols.professionals.find({}, { projection: { id: 1, fullName: 1 } }).toArray(),
    ]);
    const proMap = new Map(allPros.map((p) => [p.id, p.fullName]));
    res.json(
      allReviews.map(({ _id, ...r }) => ({
        ...r,
        professionalName: proMap.get(r.professionalId) || 'Unknown',
      }))
    );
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
    const cols = await getCollections();
    const updated = await cols.reviews.findOneAndUpdate(
      { id },
      { $set: { status } },
      { returnDocument: 'after' }
    );
    if (updated) {
      const published = await cols.reviews
        .find({ professionalId: updated.professionalId, status: 'published' })
        .toArray();
      const total = published.reduce((s, r) => s + r.rating, 0);
      const avg = published.length > 0 ? Number((total / published.length).toFixed(2)) : 0;
      await cols.professionals.updateOne(
        { id: updated.professionalId },
        { $set: { ratingAvg: avg, reviewCount: published.length } }
      );
    }
    res.json(updated);
  } catch (error) {
    console.error('Admin review update error:', error);
    res.status(500).json({ error: 'Failed to update review.' });
  }
});

app.delete('/api/admin/reviews/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const cols = await getCollections();
    const deleted = await cols.reviews.findOneAndDelete({ id });
    if (deleted) {
      const published = await cols.reviews
        .find({ professionalId: deleted.professionalId, status: 'published' })
        .toArray();
      const total = published.reduce((s, r) => s + r.rating, 0);
      const avg = published.length > 0 ? Number((total / published.length).toFixed(2)) : 0;
      await cols.professionals.updateOne(
        { id: deleted.professionalId },
        { $set: { ratingAvg: avg, reviewCount: published.length } }
      );
    }
    res.json({ ok: true });
  } catch (error) {
    console.error('Admin review delete error:', error);
    res.status(500).json({ error: 'Failed to delete review.' });
  }
});

app.get('/api/admin/enquiries', requireAdmin, async (_req, res) => {
  try {
    const cols = await getCollections();
    const [allEnq, allPros] = await Promise.all([
      cols.enquiries.find({}).sort({ createdAt: -1 }).toArray(),
      cols.professionals.find({}, { projection: { id: 1, fullName: 1 } }).toArray(),
    ]);
    const proMap = new Map(allPros.map((p) => [p.id, p.fullName]));
    res.json(
      allEnq.map(({ _id, ...e }) => ({
        ...e,
        professionalName: proMap.get(e.professionalId) || 'Unknown',
      }))
    );
  } catch (error) {
    console.error('Admin enquiries error:', error);
    res.status(500).json({ error: 'Failed to load enquiries.' });
  }
});

app.get('/api/admin/reports', requireAdmin, async (_req, res) => {
  try {
    const cols = await getCollections();
    const [allReports, allPros] = await Promise.all([
      cols.reports.find({}).sort({ createdAt: -1 }).toArray(),
      cols.professionals.find({}, { projection: { id: 1, fullName: 1 } }).toArray(),
    ]);
    const proMap = new Map(allPros.map((p) => [p.id, p.fullName]));
    res.json(
      allReports.map(({ _id, ...r }) => ({
        ...r,
        professionalName: proMap.get(r.professionalId) || 'Unknown',
      }))
    );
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
    const cols = await getCollections();
    const updated = await cols.reports.findOneAndUpdate(
      { id },
      { $set: { status } },
      { returnDocument: 'after' }
    );
    res.json(updated);
  } catch (error) {
    console.error('Admin report update error:', error);
    res.status(500).json({ error: 'Failed to update report.' });
  }
});

app.get('/api/admin/contact-messages', requireAdmin, async (_req, res) => {
  try {
    const cols = await getCollections();
    const rows = await cols.contactMessages.find({}).sort({ createdAt: -1 }).toArray();
    res.json(rows.map(({ _id, ...c }) => c));
  } catch (error) {
    console.error('Admin contact messages error:', error);
    res.status(500).json({ error: 'Failed to load contact messages.' });
  }
});

app.patch('/api/admin/contact-messages/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = req.body?.status === 'resolved' ? 'resolved' : 'unread';
    const cols = await getCollections();
    const updated = await cols.contactMessages.findOneAndUpdate(
      { id },
      { $set: { status } },
      { returnDocument: 'after' }
    );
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
    const cleanKey = String(key).trim();
    const cols = await getCollections();
    const existing = await cols.siteContent.findOne({ key: cleanKey });
    if (existing) {
      const updated = await cols.siteContent.findOneAndUpdate(
        { key: cleanKey },
        {
          $set: {
            valueEn: String(valueEn).trim(),
            valueHi: String(valueHi).trim(),
            updatedAt: new Date(),
          },
        },
        { returnDocument: 'after' }
      );
      return res.json(updated);
    }
    const id = await getNextSequence('siteContent');
    const created = {
      id,
      key: cleanKey,
      valueEn: String(valueEn).trim(),
      valueHi: String(valueHi).trim(),
      updatedAt: new Date(),
    };
    await cols.siteContent.insertOne(created);
    res.json(created);
  } catch (error) {
    console.error('Admin content update error:', error);
    res.status(500).json({ error: 'Failed to update site content.' });
  }
});

app.get('/api/admin/ads', requireAdmin, async (_req, res) => {
  try {
    const cols = await getCollections();
    const rows = await cols.advertisements.find({}).sort({ priority: 1, id: -1 }).toArray();
    const normalized = rows
      .map(({ _id, ...a }) => ({
        ...a,
        priority: typeof a.priority === 'number' ? a.priority : 10,
      }))
      .sort((a, b) => a.priority - b.priority || b.id - a.id);
    res.json(normalized);
  } catch (error) {
    console.error('Admin ads fetch error:', error);
    res.status(500).json({ error: 'Failed to load advertisements.' });
  }
});

app.post('/api/admin/ads', requireAdmin, async (req, res) => {
  try {
    const {
      titleEn,
      titleHi,
      subtitleEn,
      subtitleHi,
      placement,
      targetUrl,
      priority,
      imageUrl,
      videoUrl,
    } = req.body || {};
    if (!titleEn || !titleHi || !subtitleEn || !subtitleHi) {
      return res.status(400).json({ error: 'All bilingual fields are required' });
    }
    const cleanImage = typeof imageUrl === 'string' ? imageUrl.trim() : '';
    if (cleanImage && !isValidImageUrl(cleanImage)) {
      return res.status(400).json({ error: 'Invalid advertisement image URL.' });
    }
    const cleanVideo = typeof videoUrl === 'string' ? videoUrl.trim() : '';
    if (cleanVideo && !isValidVideoUrl(cleanVideo)) {
      return res.status(400).json({ error: 'Invalid advertisement video URL (or video file exceeds 3 MB).' });
    }
    const parsedPriority = Number(priority);
    const safePriority =
      Number.isFinite(parsedPriority) && parsedPriority >= 1
        ? Math.min(Math.max(Math.round(parsedPriority), 1), 10)
        : 1;
    const cols = await getCollections();
    const id = await getNextSequence('advertisements');
    const created = {
      id,
      titleEn: String(titleEn).trim(),
      titleHi: String(titleHi).trim(),
      subtitleEn: String(subtitleEn).trim(),
      subtitleHi: String(subtitleHi).trim(),
      placement: String(placement || 'popup_banner').trim(),
      targetUrl: String(targetUrl || '/find').trim(),
      priority: safePriority,
      ...(cleanImage ? { imageUrl: cleanImage } : {}),
      ...(cleanVideo ? { videoUrl: cleanVideo } : {}),
      isActive: true,
      createdAt: new Date(),
    };
    await cols.advertisements.insertOne(created);
    res.status(201).json(created);
  } catch (error) {
    console.error('Admin ad create error:', error);
    res.status(500).json({ error: 'Failed to create advertisement.' });
  }
});

app.patch('/api/admin/ads/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = req.body || {};
    const updates: Record<string, unknown> = {};
    if (typeof body.isActive === 'boolean') updates.isActive = body.isActive;
    if (body.priority !== undefined) {
      const p = Number(body.priority);
      if (Number.isFinite(p) && p >= 1) {
        updates.priority = Math.min(Math.max(Math.round(p), 1), 10);
      }
    }
    if (typeof body.titleEn === 'string' && body.titleEn.trim()) {
      updates.titleEn = body.titleEn.trim();
    }
    if (typeof body.titleHi === 'string' && body.titleHi.trim()) {
      updates.titleHi = body.titleHi.trim();
    }
    if (typeof body.subtitleEn === 'string' && body.subtitleEn.trim()) {
      updates.subtitleEn = body.subtitleEn.trim();
    }
    if (typeof body.subtitleHi === 'string' && body.subtitleHi.trim()) {
      updates.subtitleHi = body.subtitleHi.trim();
    }
    if (typeof body.placement === 'string' && body.placement.trim()) {
      updates.placement = body.placement.trim();
    }
    if (typeof body.targetUrl === 'string' && body.targetUrl.trim()) {
      updates.targetUrl = body.targetUrl.trim();
    }
    if (typeof body.imageUrl === 'string') {
      const cleanImg = body.imageUrl.trim();
      if (cleanImg && !isValidImageUrl(cleanImg)) {
        return res.status(400).json({ error: 'Invalid advertisement image URL.' });
      }
      updates.imageUrl = cleanImg;
    }
    if (typeof body.videoUrl === 'string') {
      const cleanVid = body.videoUrl.trim();
      if (cleanVid && !isValidVideoUrl(cleanVid)) {
        return res.status(400).json({ error: 'Invalid advertisement video URL (or video file exceeds 3 MB).' });
      }
      updates.videoUrl = cleanVid;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid advertisement updates provided.' });
    }

    const cols = await getCollections();
    const updated = await cols.advertisements.findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: 'after' }
    );
    res.json(updated);
  } catch (error) {
    console.error('Admin ad update error:', error);
    res.status(500).json({ error: 'Failed to update advertisement.' });
  }
});

app.delete('/api/admin/ads/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const cols = await getCollections();
    await cols.advertisements.deleteOne({ id });
    res.json({ ok: true });
  } catch (error) {
    console.error('Admin ad delete error:', error);
    res.status(500).json({ error: 'Failed to delete advertisement.' });
  }
});

// ---------- BUSINESS ADVERTISEMENT REQUESTS ----------

app.post('/api/ad-requests', async (req, res) => {
  try {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`adreq:${clientIp}`, 15)) {
      return res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
    }
    const body = req.body || {};
    const businessName = String(body.businessName || '').trim();
    const contactName = String(body.contactName || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    const city = String(body.city || '').trim();
    const adTitleEn = String(body.adTitleEn || '').trim();
    const adTitleHi = String(body.adTitleHi || adTitleEn).trim();
    const adSubtitleEn = String(body.adSubtitleEn || '').trim();
    const adSubtitleHi = String(body.adSubtitleHi || adSubtitleEn).trim();
    const targetUrl = String(body.targetUrl || '/find').trim();
    const placement = String(body.placement || 'popup_banner').trim();
    const durationPlan = String(body.durationPlan || '15 Days').trim();
    const notes = String(body.notes || '').trim();
    const cleanImage = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
    const cleanVideo = typeof body.videoUrl === 'string' ? body.videoUrl.trim() : '';

    if (!businessName || !contactName || !phone || !city || !adTitleEn || !adSubtitleEn) {
      return res.status(400).json({
        error: 'Business name, contact person, phone, city, ad title, and ad description are required.',
      });
    }
    if (cleanImage && !isValidImageUrl(cleanImage)) {
      return res.status(400).json({ error: 'Invalid banner image URL.' });
    }
    if (cleanVideo && !isValidVideoUrl(cleanVideo)) {
      return res.status(400).json({ error: 'Invalid video URL (or uploaded video exceeds 3 MB).' });
    }

    const parsedPriority = Number(body.preferredPriority);
    const preferredPriority =
      Number.isFinite(parsedPriority) && parsedPriority >= 1
        ? Math.min(Math.max(Math.round(parsedPriority), 1), 10)
        : 3;

    const cols = await getCollections();
    const id = await getNextSequence('adRequests');
    const created = {
      id,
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
      preferredPriority,
      durationPlan,
      ...(cleanImage ? { imageUrl: cleanImage } : {}),
      ...(cleanVideo ? { videoUrl: cleanVideo } : {}),
      notes,
      status: 'pending' as const,
      createdAt: new Date(),
    };
    await cols.adRequests.insertOne(created);
    res.status(201).json(created);
  } catch (error) {
    console.error('Business ad request submit error:', error);
    res.status(500).json({ error: 'Could not submit advertisement request.' });
  }
});

app.get('/api/admin/ad-requests', requireAdmin, async (_req, res) => {
  try {
    const cols = await getCollections();
    const rows = await cols.adRequests.find({}).sort({ createdAt: -1 }).toArray();
    res.json(rows.map(({ _id, ...r }) => r));
  } catch (error) {
    console.error('Admin ad requests fetch error:', error);
    res.status(500).json({ error: 'Failed to load business advertisement requests.' });
  }
});

app.patch('/api/admin/ad-requests/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, priority } = req.body || {};
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }

    const cols = await getCollections();
    const existing = await cols.adRequests.findOne({ id });
    if (!existing) {
      return res.status(404).json({ error: 'Advertisement request not found.' });
    }

    let publishedAdId = existing.publishedAdId;
    if (status === 'approved' && !publishedAdId) {
      const adId = await getNextSequence('advertisements');
      const parsedP = Number(priority ?? existing.preferredPriority);
      const safePriority =
        Number.isFinite(parsedP) && parsedP >= 1
          ? Math.min(Math.max(Math.round(parsedP), 1), 10)
          : 3;

      await cols.advertisements.insertOne({
        id: adId,
        titleEn: existing.adTitleEn,
        titleHi: existing.adTitleHi || existing.adTitleEn,
        subtitleEn: existing.adSubtitleEn,
        subtitleHi: existing.adSubtitleHi || existing.adSubtitleEn,
        placement: existing.placement || 'popup_banner',
        targetUrl: existing.targetUrl || '/find',
        priority: safePriority,
        ...(existing.imageUrl ? { imageUrl: existing.imageUrl } : {}),
        ...(existing.videoUrl ? { videoUrl: existing.videoUrl } : {}),
        isActive: true,
        createdAt: new Date(),
      });
      publishedAdId = adId;
    }

    const updated = await cols.adRequests.findOneAndUpdate(
      { id },
      {
        $set: {
          status,
          ...(publishedAdId ? { publishedAdId } : {}),
        },
      },
      { returnDocument: 'after' }
    );
    res.json(updated);
  } catch (error) {
    console.error('Admin ad request update error:', error);
    res.status(500).json({ error: 'Failed to update business advertisement request.' });
  }
});

app.delete('/api/admin/ad-requests/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const cols = await getCollections();
    await cols.adRequests.deleteOne({ id });
    res.json({ ok: true });
  } catch (error) {
    console.error('Admin ad request delete error:', error);
    res.status(500).json({ error: 'Failed to delete business advertisement request.' });
  }
});

// ---------- JOBS & CAREERS ROUTES ----------

function escapeJobRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

app.get('/api/jobs', async (req, res) => {
  try {
    await ensureSeeded();
    const cols = await getCollections();
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
    const jobType = typeof req.query.jobType === 'string' ? req.query.jobType.trim() : '';
    const department = typeof req.query.department === 'string' ? req.query.department.trim() : '';

    const conditions: Array<Record<string, unknown>> = [
      { isActive: true },
      { $or: [{ status: 'approved' }, { status: { $exists: false } }] },
    ];
    if (q) {
      const rx = new RegExp(escapeJobRegex(q), 'i');
      conditions.push({
        $or: [
          { titleEn: rx },
          { titleHi: rx },
          { departmentEn: rx },
          { departmentHi: rx },
          { skills: rx },
          { descriptionEn: rx },
          { descriptionHi: rx },
          { city: rx },
        ],
      });
    }
    if (city) {
      conditions.push({ city: new RegExp(escapeJobRegex(city), 'i') });
    }
    if (jobType) {
      conditions.push({ jobType: new RegExp(escapeJobRegex(jobType), 'i') });
    }
    if (department) {
      conditions.push({
        $or: [
          { departmentEn: new RegExp(escapeJobRegex(department), 'i') },
          { departmentHi: new RegExp(escapeJobRegex(department), 'i') },
        ],
      });
    }

    const jobsList = await cols.jobs
      .find({ $and: conditions })
      .sort({ id: -1 })
      .toArray();

    res.json(jobsList.map(({ _id, ...j }) => j));
  } catch (error) {
    console.error('Jobs search error:', error);
    res.status(500).json({ error: 'Failed to load job openings.' });
  }
});

app.post('/api/jobs/apply', async (req, res) => {
  try {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`jobapply:${clientIp}`, 10)) {
      return res.status(429).json({ error: 'Too many applications. Please wait a minute.' });
    }

    await ensureSeeded();
    const {
      jobId,
      jobTitle,
      applicantName,
      email,
      phone,
      city,
      experience,
      preferredRole,
      portfolioUrl,
      coverNote,
      cvFileName,
      cvMimeType,
      cvFileSize,
      cvDataUrl,
      websiteUrl,
    } = req.body || {};

    if (websiteUrl) {
      return res.status(200).json({ ok: true });
    }

    if (!applicantName || typeof applicantName !== 'string' || applicantName.trim().length < 2) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email address is required.' });
    }
    if (!phone || typeof phone !== 'string' || phone.trim().length < 7) {
      return res.status(400).json({ error: 'Valid mobile number is required.' });
    }
    if (!cvDataUrl || typeof cvDataUrl !== 'string' || !cvDataUrl.startsWith('data:')) {
      return res.status(400).json({ error: 'Please upload or drop your CV file (PDF, DOC, or DOCX).' });
    }
    if (cvDataUrl.length > 4_000_000) {
      return res.status(400).json({ error: 'CV file is too large (max ~2.5 MB).' });
    }

    const cols = await getCollections();
    const numericJobId = jobId ? Number(jobId) : null;
    let resolvedTitle =
      typeof jobTitle === 'string' && jobTitle.trim()
        ? jobTitle.trim().slice(0, 160)
        : 'General CV Drop';
    let jobOwnerUserId: number | null = null;

    if (numericJobId && Number.isInteger(numericJobId)) {
      const foundJob = await cols.jobs.findOne({ id: numericJobId });
      if (foundJob) {
        resolvedTitle = foundJob.titleEn;
        jobOwnerUserId = foundJob.postedByUserId ?? null;
      }
    }

    const appId = await getNextSequence('jobApplications');
    const created = {
      id: appId,
      jobId: numericJobId && Number.isInteger(numericJobId) ? numericJobId : null,
      jobOwnerUserId,
      jobTitle: resolvedTitle,
      applicantName: applicantName.trim().slice(0, 120),
      email: email.trim().toLowerCase().slice(0, 160),
      phone: phone.trim().slice(0, 30),
      city: typeof city === 'string' ? city.trim().slice(0, 80) : '',
      experience: typeof experience === 'string' ? experience.trim().slice(0, 80) : '',
      preferredRole: typeof preferredRole === 'string' ? preferredRole.trim().slice(0, 120) : '',
      portfolioUrl: typeof portfolioUrl === 'string' ? portfolioUrl.trim().slice(0, 300) : '',
      coverNote: typeof coverNote === 'string' ? coverNote.trim().slice(0, 2000) : '',
      cvFileName: typeof cvFileName === 'string' ? cvFileName.trim().slice(0, 160) : 'resume.pdf',
      cvMimeType: typeof cvMimeType === 'string' ? cvMimeType.trim().slice(0, 120) : 'application/pdf',
      cvFileSize: Number(cvFileSize) || 0,
      cvDataUrl,
      status: 'new' as const,
      createdAt: new Date(),
    };

    await cols.jobApplications.insertOne(created);
    const { cvDataUrl: _omit, ...safeCreated } = created;
    res.status(201).json(safeCreated);
  } catch (error) {
    console.error('Job application error:', error);
    res.status(500).json({ error: 'Failed to submit job application.' });
  }
});

app.get('/api/professional/jobs', requireAuth, async (req: AuthRequest, res) => {
  try {
    const cols = await getCollections();
    const list = await cols.jobs
      .find({ postedByUserId: req.dbUser!.id })
      .sort({ id: -1 })
      .toArray();
    res.json(list.map(({ _id, ...j }) => j));
  } catch (error) {
    console.error('Provider jobs fetch error:', error);
    res.status(500).json({ error: 'Failed to load your posted jobs.' });
  }
});

app.post('/api/professional/jobs', requireAuth, async (req: AuthRequest, res) => {
  try {
    const cols = await getCollections();
    const pro = await cols.professionals.findOne({ userId: req.dbUser!.id });
    if (!pro && req.dbUser!.role !== 'professional' && req.dbUser!.role !== 'admin') {
      return res.status(403).json({
        error: 'Only registered Service Providers can post job openings.',
      });
    }

    const {
      titleEn,
      titleHi,
      departmentEn,
      departmentHi,
      city,
      jobType,
      experience,
      salaryRange,
      skills,
      descriptionEn,
      descriptionHi,
    } = req.body || {};

    if (!titleEn || typeof titleEn !== 'string' || titleEn.trim().length < 2) {
      return res.status(400).json({ error: 'Job title is required.' });
    }
    if (!city || typeof city !== 'string' || city.trim().length < 2) {
      return res.status(400).json({ error: 'City / location is required.' });
    }
    if (!descriptionEn || typeof descriptionEn !== 'string' || descriptionEn.trim().length < 10) {
      return res.status(400).json({ error: 'Job description (at least 10 characters) is required.' });
    }

    const id = await getNextSequence('jobs');
    const created = {
      id,
      titleEn: titleEn.trim().slice(0, 140),
      titleHi: typeof titleHi === 'string' && titleHi.trim() ? titleHi.trim().slice(0, 140) : titleEn.trim().slice(0, 140),
      departmentEn: typeof departmentEn === 'string' && departmentEn.trim() ? departmentEn.trim().slice(0, 80) : 'Service & Field Work',
      departmentHi: typeof departmentHi === 'string' && departmentHi.trim() ? departmentHi.trim().slice(0, 80) : 'सेवा एवं फील्ड कार्य',
      city: city.trim().slice(0, 80),
      jobType: typeof jobType === 'string' && jobType.trim() ? jobType.trim().slice(0, 50) : 'Full-Time',
      experience: typeof experience === 'string' && experience.trim() ? experience.trim().slice(0, 60) : '0–3 years',
      salaryRange: typeof salaryRange === 'string' && salaryRange.trim() ? salaryRange.trim().slice(0, 80) : 'As per experience',
      skills: typeof skills === 'string' ? skills.trim().slice(0, 300) : '',
      descriptionEn: descriptionEn.trim().slice(0, 2000),
      descriptionHi: typeof descriptionHi === 'string' && descriptionHi.trim() ? descriptionHi.trim().slice(0, 2000) : descriptionEn.trim().slice(0, 2000),
      postedByUserId: req.dbUser!.id,
      postedByName: pro?.fullName || req.dbUser!.name,
      status: 'pending' as const,
      isActive: true,
      createdAt: new Date(),
    };

    await cols.jobs.insertOne(created);
    res.status(201).json(created);
  } catch (error) {
    console.error('Provider job create error:', error);
    res.status(500).json({ error: 'Failed to submit job opening.' });
  }
});

app.delete('/api/professional/jobs/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const cols = await getCollections();
    const deleted = await cols.jobs.findOneAndDelete({
      id,
      postedByUserId: req.dbUser!.id,
    });
    if (!deleted) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json({ ok: true });
  } catch (error) {
    console.error('Provider job delete error:', error);
    res.status(500).json({ error: 'Failed to delete job.' });
  }
});

app.get('/api/professional/job-applications', requireAuth, async (req: AuthRequest, res) => {
  try {
    const cols = await getCollections();
    const apps = await cols.jobApplications
      .find({ jobOwnerUserId: req.dbUser!.id })
      .sort({ createdAt: -1 })
      .toArray();
    res.json(apps.map(({ _id, ...a }) => a));
  } catch (error) {
    console.error('Job poster applications error:', error);
    res.status(500).json({ error: 'Failed to load applications for your jobs.' });
  }
});

app.patch('/api/professional/job-applications/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const status = req.body?.status;
    if (!['new', 'shortlisted', 'reviewed', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid application status' });
    }
    const cols = await getCollections();
    const updated = await cols.jobApplications.findOneAndUpdate(
      { id, jobOwnerUserId: req.dbUser!.id },
      { $set: { status } },
      { returnDocument: 'after' }
    );
    if (!updated) {
      return res.status(403).json({
        error: 'Forbidden: Only the job poster can update applications for this job.',
      });
    }
    res.json(updated);
  } catch (error) {
    console.error('Job poster application update error:', error);
    res.status(500).json({ error: 'Failed to update application.' });
  }
});

app.get('/api/admin/jobs', requireAdmin, async (_req, res) => {
  try {
    const cols = await getCollections();
    const list = await cols.jobs.find({}).sort({ id: -1 }).toArray();
    res.json(list.map(({ _id, ...j }) => j));
  } catch (error) {
    console.error('Admin jobs load error:', error);
    res.status(500).json({ error: 'Failed to load jobs.' });
  }
});

app.post('/api/admin/jobs', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const {
      titleEn,
      titleHi,
      departmentEn,
      departmentHi,
      city,
      jobType,
      experience,
      salaryRange,
      skills,
      descriptionEn,
      descriptionHi,
    } = req.body || {};

    if (!titleEn || !city || !descriptionEn) {
      return res.status(400).json({ error: 'Job title, city, and description are required.' });
    }

    const cols = await getCollections();
    const id = await getNextSequence('jobs');
    const created = {
      id,
      titleEn: String(titleEn).trim(),
      titleHi: String(titleHi || titleEn).trim(),
      departmentEn: String(departmentEn || 'Operations').trim(),
      departmentHi: String(departmentHi || departmentEn || 'संचालन').trim(),
      city: String(city).trim(),
      jobType: String(jobType || 'Full-Time').trim(),
      experience: String(experience || '0–3 years').trim(),
      salaryRange: String(salaryRange || 'Competitive').trim(),
      skills: String(skills || '').trim(),
      descriptionEn: String(descriptionEn).trim(),
      descriptionHi: String(descriptionHi || descriptionEn).trim(),
      postedByUserId: req.dbUser!.id,
      postedByName: 'OURHELPS Admin',
      status: 'approved' as const,
      isActive: true,
      createdAt: new Date(),
    };
    await cols.jobs.insertOne(created);
    res.status(201).json(created);
  } catch (error) {
    console.error('Admin job create error:', error);
    res.status(500).json({ error: 'Failed to create job.' });
  }
});

app.patch('/api/admin/jobs/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { isActive, status } = req.body || {};
    const updates: Record<string, unknown> = {};
    if (typeof isActive === 'boolean') updates.isActive = isActive;
    if (['pending', 'approved', 'rejected'].includes(status)) {
      updates.status = status;
    }
    const cols = await getCollections();
    const updated = await cols.jobs.findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: 'after' }
    );
    res.json(updated);
  } catch (error) {
    console.error('Admin job toggle error:', error);
    res.status(500).json({ error: 'Failed to update job.' });
  }
});

app.delete('/api/admin/jobs/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const cols = await getCollections();
    await cols.jobs.deleteOne({ id });
    res.json({ ok: true });
  } catch (error) {
    console.error('Admin job delete error:', error);
    res.status(500).json({ error: 'Failed to delete job.' });
  }
});

app.get('/api/admin/job-applications', requireAdmin, async (_req, res) => {
  return res.status(403).json({
    error: 'Forbidden: Only the job poster can view job applications. Super Admin can only approve jobs for listing.',
  });
});

app.patch('/api/admin/job-applications/:id', requireAdmin, async (_req, res) => {
  return res.status(403).json({
    error: 'Forbidden: Only the job poster can manage job applications. Super Admin can only approve jobs for listing.',
  });
});

// ---------- VITE / STATIC FRONTEND SERVING ----------

async function startServer() {
  try {
    await ensureSeeded();
  } catch (err) {
    console.error('Initial MongoDB seed check failed (will retry on first request):', err);
  }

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

if (!process.env.VERCEL) {
  startServer();
}

export { app };
export default app;
