import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  real,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').notNull().default(''),
  phone: text('phone').notNull().default(''),
  role: text('role').notNull().default('customer'), // 'customer' | 'professional' | 'admin'
  preferredLanguage: text('preferred_language').notNull().default('en'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  code: text('code').notNull(),
  nameEn: text('name_en').notNull(),
  nameHi: text('name_hi').notNull(),
  descriptionEn: text('description_en').notNull().default(''),
  descriptionHi: text('description_hi').notNull().default(''),
  icon: text('icon').notNull().default('Briefcase'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const occupations = pgTable('occupations', {
  id: serial('id').primaryKey(),
  categoryId: integer('category_id')
    .references(() => categories.id, { onDelete: 'cascade' })
    .notNull(),
  slug: text('slug').notNull().unique(),
  nameEn: text('name_en').notNull(),
  nameHi: text('name_hi').notNull(),
  keywords: text('keywords').notNull().default(''),
  isPopular: boolean('is_popular').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const professionals = pgTable('professionals', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  fullName: text('full_name').notNull(),
  photoUrl: text('photo_url').notNull().default(''),
  occupationId: integer('occupation_id')
    .references(() => occupations.id, { onDelete: 'restrict' })
    .notNull(),
  categoryId: integer('category_id')
    .references(() => categories.id, { onDelete: 'restrict' })
    .notNull(),
  mobile: text('mobile').notNull(),
  whatsapp: text('whatsapp').notNull(),
  email: text('email').notNull(),
  city: text('city').notNull(),
  locality: text('locality').notNull().default(''),
  fullAddress: text('full_address').notNull(),
  pinCode: text('pin_code').notNull(),
  experienceYears: integer('experience_years').notNull().default(1),
  skills: text('skills').notNull(),
  qualification: text('qualification').notNull().default(''),
  serviceDescription: text('service_description').notNull(),
  expectedCharges: text('expected_charges').notNull(),
  workingHours: text('working_hours').notNull(),
  status: text('status').notNull().default('pending'), // 'pending' | 'approved' | 'rejected' | 'suspended'
  isVerified: boolean('is_verified').notNull().default(false),
  isFeatured: boolean('is_featured').notNull().default(false),
  ratingAvg: real('rating_avg').notNull().default(0),
  reviewCount: integer('review_count').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  professionalId: integer('professional_id')
    .references(() => professionals.id, { onDelete: 'cascade' })
    .notNull(),
  customerId: integer('customer_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  customerName: text('customer_name').notNull(),
  rating: integer('rating').notNull(),
  comment: text('comment').notNull(),
  status: text('status').notNull().default('published'), // 'published' | 'hidden'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const enquiries = pgTable('enquiries', {
  id: serial('id').primaryKey(),
  professionalId: integer('professional_id')
    .references(() => professionals.id, { onDelete: 'cascade' })
    .notNull(),
  customerId: integer('customer_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  senderName: text('sender_name').notNull(),
  senderPhone: text('sender_phone').notNull(),
  senderEmail: text('sender_email').notNull().default(''),
  city: text('city').notNull().default(''),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'), // 'new' | 'contacted' | 'resolved'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const favorites = pgTable('favorites', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  professionalId: integer('professional_id')
    .references(() => professionals.id, { onDelete: 'cascade' })
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const recentSearches = pgTable('recent_searches', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  queryText: text('query_text').notNull(),
  categorySlug: text('category_slug').notNull().default(''),
  city: text('city').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const reports = pgTable('reports', {
  id: serial('id').primaryKey(),
  professionalId: integer('professional_id')
    .references(() => professionals.id, { onDelete: 'cascade' })
    .notNull(),
  reporterId: integer('reporter_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  reason: text('reason').notNull(),
  details: text('details').notNull(),
  status: text('status').notNull().default('open'), // 'open' | 'reviewed' | 'dismissed'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('unread'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const siteContent = pgTable('site_content', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  valueEn: text('value_en').notNull(),
  valueHi: text('value_hi').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const advertisements = pgTable('advertisements', {
  id: serial('id').primaryKey(),
  titleEn: text('title_en').notNull(),
  titleHi: text('title_hi').notNull(),
  subtitleEn: text('subtitle_en').notNull(),
  subtitleHi: text('subtitle_hi').notNull(),
  placement: text('placement').notNull().default('homepage_banner'),
  targetUrl: text('target_url').notNull().default('/find'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const categoriesRelations = relations(categories, ({ many }) => ({
  occupations: many(occupations),
  professionals: many(professionals),
}));

export const occupationsRelations = relations(occupations, ({ one, many }) => ({
  category: one(categories, {
    fields: [occupations.categoryId],
    references: [categories.id],
  }),
  professionals: many(professionals),
}));

export const professionalsRelations = relations(professionals, ({ one, many }) => ({
  user: one(users, {
    fields: [professionals.userId],
    references: [users.id],
  }),
  occupation: one(occupations, {
    fields: [professionals.occupationId],
    references: [occupations.id],
  }),
  category: one(categories, {
    fields: [professionals.categoryId],
    references: [categories.id],
  }),
  reviews: many(reviews),
  enquiries: many(enquiries),
}));
