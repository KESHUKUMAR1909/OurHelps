export type Language = 'en' | 'hi';
export type ThemeMode = 'light' | 'dark';

export interface Category {
  id: number;
  slug: string;
  code: string;
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  descriptionHi: string;
  icon: string;
  sortOrder: number;
  occupationCount?: number;
  professionalCount?: number;
}

export interface Occupation {
  id: number;
  categoryId: number;
  slug: string;
  nameEn: string;
  nameHi: string;
  keywords: string;
  isPopular: boolean;
}

export interface Advertisement {
  id: number;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  placement: string;
  targetUrl: string;
  priority: number;
  imageUrl?: string;
  videoUrl?: string;
  isActive: boolean;
}

export interface BootstrapData {
  categories: Category[];
  occupations: Occupation[];
  popularOccupations: Occupation[];
  content: Record<string, { en: string; hi: string }>;
  advertisements: Advertisement[];
  cities: string[];
  stats: {
    totalCategories: number;
    totalOccupations: number;
    totalProfessionals: number;
    totalCities: number;
  };
}

export interface ProfessionalSummary {
  id: number;
  fullName: string;
  photoUrl: string;
  city: string;
  locality: string;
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
  mobile: string;
  whatsapp: string;
  email: string;
  isVerified: boolean;
  isFeatured: boolean;
  ratingAvg: number;
  reviewCount: number;
  occupationId: number;
  occupationSlug: string;
  occupationNameEn: string;
  occupationNameHi: string;
  categoryId: number;
  categorySlug: string;
  categoryNameEn: string;
  categoryNameHi: string;
}

export interface ReviewItem {
  id: number;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProfessionalDetail extends ProfessionalSummary {
  fullAddress: string;
  status: string;
  createdAt: string;
  reviews: ReviewItem[];
}

export interface DbUser {
  id: number;
  uid: string;
  email: string;
  name: string;
  phone: string;
  city?: string;
  role: 'customer' | 'professional' | 'admin';
  preferredLanguage: Language;
  isActive: boolean;
}

export interface DashboardPayload {
  user: DbUser;
  favorites: Array<{
    favoriteId: number;
    id: number;
    fullName: string;
    city: string;
    locality: string;
    expectedCharges: string;
    isVerified: boolean;
    ratingAvg: number;
    reviewCount: number;
    occupationNameEn: string;
    occupationNameHi: string;
  }>;
  enquiries: Array<{
    id: number;
    professionalId: number;
    professionalName: string;
    occupationNameEn: string;
    occupationNameHi: string;
    message: string;
    status: string;
    createdAt: string;
  }>;
  recentSearches: Array<{
    id: number;
    queryText: string;
    categorySlug: string;
    city: string;
    createdAt: string;
  }>;
  professionalProfile: {
    id: number;
    fullName: string;
    status: string;
    isVerified: boolean;
  } | null;
}
