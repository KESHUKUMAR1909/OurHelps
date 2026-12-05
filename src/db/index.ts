import 'dotenv/config';
import { Collection, Db, MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || '';
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'ourhelps';

declare global {
  var _mongoClient: MongoClient | undefined;
  var _mongoDbPromise: Promise<Db> | undefined;
}

export interface CounterDoc {
  _id: string;
  seq: number;
}

export interface UserDoc {
  id: number;
  uid: string;
  email: string;
  passwordHash: string;
  name: string;
  phone: string;
  city?: string;
  role: 'customer' | 'professional' | 'admin';
  preferredLanguage: 'en' | 'hi';
  isActive: boolean;
  createdAt: Date;
}

export interface CategoryDoc {
  id: number;
  slug: string;
  code: string;
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  descriptionHi: string;
  icon: string;
  sortOrder: number;
  createdAt: Date;
}

export interface OccupationDoc {
  id: number;
  categoryId: number;
  slug: string;
  nameEn: string;
  nameHi: string;
  keywords: string;
  isPopular: boolean;
  createdAt: Date;
}

export interface ProfessionalDoc {
  id: number;
  userId: number;
  fullName: string;
  photoUrl: string;
  occupationId: number;
  categoryId: number;
  mobile: string;
  whatsapp: string;
  email: string;
  city: string;
  locality: string;
  fullAddress: string;
  pinCode: string;
  experienceYears: number;
  skills: string;
  qualification: string;
  serviceDescription: string;
  expectedCharges: string;
  workingHours: string;
  serviceModes?: string;
  languagesSpoken?: string;
  isAvailable?: boolean;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  isVerified: boolean;
  isFeatured: boolean;
  ratingAvg: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewDoc {
  id: number;
  professionalId: number;
  customerId: number;
  customerName: string;
  rating: number;
  comment: string;
  status: 'published' | 'hidden';
  createdAt: Date;
}

export interface EnquiryDoc {
  id: number;
  professionalId: number;
  customerId: number | null;
  senderName: string;
  senderPhone: string;
  senderEmail: string;
  city: string;
  message: string;
  status: 'new' | 'contacted' | 'resolved';
  createdAt: Date;
}

export interface FavoriteDoc {
  id: number;
  userId: number;
  professionalId: number;
  createdAt: Date;
}

export interface RecentSearchDoc {
  id: number;
  userId: number;
  queryText: string;
  categorySlug: string;
  city: string;
  createdAt: Date;
}

export interface ReportDoc {
  id: number;
  professionalId: number;
  reporterId: number | null;
  reason: string;
  details: string;
  status: 'open' | 'reviewed' | 'dismissed';
  createdAt: Date;
}

export interface ContactMessageDoc {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'unread' | 'resolved';
  createdAt: Date;
}

export interface SiteContentDoc {
  id: number;
  key: string;
  valueEn: string;
  valueHi: string;
  updatedAt: Date;
}

export interface AdvertisementDoc {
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
  createdAt: Date;
}

export interface AdRequestDoc {
  id: number;
  businessName: string;
  contactName: string;
  phone: string;
  email: string;
  city: string;
  adTitleEn: string;
  adTitleHi: string;
  adSubtitleEn: string;
  adSubtitleHi: string;
  targetUrl: string;
  placement: string;
  preferredPriority: number;
  durationPlan: string;
  imageUrl?: string;
  videoUrl?: string;
  notes: string;
  status: 'pending' | 'approved' | 'rejected';
  publishedAdId?: number;
  createdAt: Date;
}

export interface JobDoc {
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
  postedByUserId?: number | null;
  postedByName?: string;
  status?: 'pending' | 'approved' | 'rejected';
  isActive: boolean;
  createdAt: Date;
}

export interface JobApplicationDoc {
  id: number;
  jobId: number | null;
  jobOwnerUserId?: number | null;
  jobTitle: string;
  applicantName: string;
  email: string;
  phone: string;
  city: string;
  experience: string;
  preferredRole: string;
  portfolioUrl: string;
  coverNote: string;
  cvFileName: string;
  cvMimeType: string;
  cvFileSize: number;
  cvDataUrl: string;
  status: 'new' | 'shortlisted' | 'reviewed' | 'rejected';
  createdAt: Date;
}

async function initIndexes(db: Db) {
  await Promise.all([
    db.collection('users').createIndex({ id: 1 }, { unique: true }),
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('categories').createIndex({ id: 1 }, { unique: true }),
    db.collection('categories').createIndex({ slug: 1 }, { unique: true }),
    db.collection('occupations').createIndex({ id: 1 }, { unique: true }),
    db.collection('occupations').createIndex({ slug: 1 }, { unique: true }),
    db.collection('occupations').createIndex({ categoryId: 1 }),
    db.collection('professionals').createIndex({ id: 1 }, { unique: true }),
    db.collection('professionals').createIndex({ userId: 1 }, { unique: true }),
    db.collection('professionals').createIndex({ status: 1, categoryId: 1, occupationId: 1 }),
    db.collection('professionals').createIndex({ city: 1, pinCode: 1 }),
    db.collection('reviews').createIndex({ id: 1 }, { unique: true }),
    db.collection('reviews').createIndex({ professionalId: 1 }),
    db.collection('enquiries').createIndex({ id: 1 }, { unique: true }),
    db.collection('enquiries').createIndex({ professionalId: 1 }),
    db.collection('favorites').createIndex({ id: 1 }, { unique: true }),
    db.collection('favorites').createIndex({ userId: 1, professionalId: 1 }, { unique: true }),
    db.collection('recentSearches').createIndex({ id: 1 }, { unique: true }),
    db.collection('recentSearches').createIndex({ userId: 1 }),
    db.collection('reports').createIndex({ id: 1 }, { unique: true }),
    db.collection('contactMessages').createIndex({ id: 1 }, { unique: true }),
    db.collection('siteContent').createIndex({ id: 1 }, { unique: true }),
    db.collection('siteContent').createIndex({ key: 1 }, { unique: true }),
    db.collection('advertisements').createIndex({ id: 1 }, { unique: true }),
    db.collection('advertisements').createIndex({ isActive: 1, priority: 1, id: -1 }),
    db.collection('adRequests').createIndex({ id: 1 }, { unique: true }),
    db.collection('adRequests').createIndex({ status: 1, createdAt: -1 }),
    db.collection('jobs').createIndex({ id: 1 }, { unique: true }),
    db.collection('jobs').createIndex({ isActive: 1, city: 1 }),
    db.collection('jobApplications').createIndex({ id: 1 }, { unique: true }),
    db.collection('jobApplications').createIndex({ jobOwnerUserId: 1, createdAt: -1 }),
    db.collection('jobApplications').createIndex({ createdAt: -1 }),
  ]);
}

export async function getDb(): Promise<Db> {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is not configured.');
  }
  if (!global._mongoDbPromise) {
    global._mongoDbPromise = (async () => {
      const client = new MongoClient(MONGODB_URI, {
        maxPoolSize: 15,
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      });
      await client.connect();
      global._mongoClient = client;
      const db = client.db(MONGODB_DB_NAME);
      await initIndexes(db);
      console.log(`Connected to MongoDB database "${MONGODB_DB_NAME}"`);
      return db;
    })().catch((err) => {
      global._mongoDbPromise = undefined;
      throw err;
    });
  }
  return global._mongoDbPromise;
}

export async function getNextSequence(name: string): Promise<number> {
  const db = await getDb();
  const res = await db
    .collection<CounterDoc>('counters')
    .findOneAndUpdate(
      { _id: name },
      { $inc: { seq: 1 } },
      { upsert: true, returnDocument: 'after' }
    );
  return res?.seq ?? 1;
}

export async function getCollections() {
  const db = await getDb();
  return {
    users: db.collection<UserDoc>('users') as Collection<UserDoc>,
    categories: db.collection<CategoryDoc>('categories') as Collection<CategoryDoc>,
    occupations: db.collection<OccupationDoc>('occupations') as Collection<OccupationDoc>,
    professionals: db.collection<ProfessionalDoc>('professionals') as Collection<ProfessionalDoc>,
    reviews: db.collection<ReviewDoc>('reviews') as Collection<ReviewDoc>,
    enquiries: db.collection<EnquiryDoc>('enquiries') as Collection<EnquiryDoc>,
    favorites: db.collection<FavoriteDoc>('favorites') as Collection<FavoriteDoc>,
    recentSearches: db.collection<RecentSearchDoc>('recentSearches') as Collection<RecentSearchDoc>,
    reports: db.collection<ReportDoc>('reports') as Collection<ReportDoc>,
    contactMessages: db.collection<ContactMessageDoc>('contactMessages') as Collection<ContactMessageDoc>,
    siteContent: db.collection<SiteContentDoc>('siteContent') as Collection<SiteContentDoc>,
    advertisements: db.collection<AdvertisementDoc>('advertisements') as Collection<AdvertisementDoc>,
    adRequests: db.collection<AdRequestDoc>('adRequests') as Collection<AdRequestDoc>,
    jobs: db.collection<JobDoc>('jobs') as Collection<JobDoc>,
    jobApplications: db.collection<JobApplicationDoc>('jobApplications') as Collection<JobApplicationDoc>,
  };
}
