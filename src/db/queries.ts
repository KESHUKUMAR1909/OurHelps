import { and, count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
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
} from './schema.ts';
import { ensureSeeded } from './seed.ts';

function parseSearchQuery(rawQuery: string, explicitCity: string) {
  let cleanQuery = rawQuery.trim();
  let inferredCity = explicitCity.trim();

  // Handle patterns like "Electrician in Delhi" or "Plumber near Mumbai"
  if (!inferredCity && cleanQuery) {
    const match = cleanQuery.match(/^(.+?)\s+(?:in|at|near|में)\s+([a-zA-Z\u0900-\u097F\s]+)$/i);
    if (match) {
      cleanQuery = match[1].trim();
      inferredCity = match[2].trim();
    }
  }

  return { cleanQuery, inferredCity };
}

export async function getBootstrapData() {
  try {
    await ensureSeeded();

    const [
      allCategories,
      allOccupations,
      contentRows,
      activeAds,
      approvedProsCount,
      cityRows,
    ] = await Promise.all([
      db.select().from(categories).orderBy(categories.sortOrder, categories.id),
      db.select().from(occupations).orderBy(occupations.nameEn),
      db.select().from(siteContent),
      db
        .select()
        .from(advertisements)
        .where(eq(advertisements.isActive, true))
        .orderBy(desc(advertisements.id)),
      db
        .select({ value: count() })
        .from(professionals)
        .where(eq(professionals.status, 'approved')),
      db
        .selectDistinct({ city: professionals.city })
        .from(professionals)
        .where(eq(professionals.status, 'approved')),
    ]);

    const proCountsByCat = await db
      .select({
        categoryId: professionals.categoryId,
        count: count(),
      })
      .from(professionals)
      .where(eq(professionals.status, 'approved'))
      .groupBy(professionals.categoryId);

    const catProMap = new Map<number, number>();
    for (const row of proCountsByCat) {
      catProMap.set(row.categoryId, Number(row.count));
    }

    const occCountByCat = new Map<number, number>();
    for (const occ of allOccupations) {
      occCountByCat.set(occ.categoryId, (occCountByCat.get(occ.categoryId) || 0) + 1);
    }

    const enrichedCategories = allCategories.map((cat) => ({
      ...cat,
      occupationCount: occCountByCat.get(cat.id) || 0,
      professionalCount: catProMap.get(cat.id) || 0,
    }));

    const contentMap: Record<string, { en: string; hi: string }> = {};
    for (const item of contentRows) {
      contentMap[item.key] = { en: item.valueEn, hi: item.valueHi };
    }

    return {
      categories: enrichedCategories,
      occupations: allOccupations,
      popularOccupations: allOccupations.filter((o) => o.isPopular),
      content: contentMap,
      advertisements: activeAds,
      cities: cityRows.map((c) => c.city).filter(Boolean).sort(),
      stats: {
        totalCategories: allCategories.length,
        totalOccupations: allOccupations.length,
        totalProfessionals: Number(approvedProsCount[0]?.value || 0),
        totalCities: cityRows.length,
      },
    };
  } catch (error) {
    console.error('Database bootstrap query failed:', error);
    throw new Error('Failed to load directory data.', { cause: error });
  }
}

export interface SearchFilters {
  q?: string;
  category?: string;
  occupation?: string;
  city?: string;
  pinCode?: string;
  verifiedOnly?: boolean;
  minRating?: number;
  sort?: string;
}

export async function searchProfessionals(filters: SearchFilters) {
  try {
    await ensureSeeded();

    const { cleanQuery, inferredCity } = parseSearchQuery(
      filters.q || '',
      filters.city || ''
    );

    const conditions = [eq(professionals.status, 'approved')];

    if (filters.verifiedOnly) {
      conditions.push(eq(professionals.isVerified, true));
    }

    if (filters.minRating && filters.minRating > 0) {
      conditions.push(sql`${professionals.ratingAvg} >= ${filters.minRating}`);
    }

    if (filters.pinCode && filters.pinCode.trim()) {
      conditions.push(ilike(professionals.pinCode, `%${filters.pinCode.trim()}%`));
    }

    if (inferredCity) {
      const cityPattern = `%${inferredCity}%`;
      conditions.push(
        or(
          ilike(professionals.city, cityPattern),
          ilike(professionals.locality, cityPattern),
          ilike(professionals.pinCode, cityPattern),
          ilike(professionals.fullAddress, cityPattern)
        )!
      );
    }

    if (filters.category && filters.category.trim()) {
      const catVal = filters.category.trim();
      const matchedCat = await db
        .select({ id: categories.id })
        .from(categories)
        .where(
          or(
            eq(categories.slug, catVal),
            ilike(categories.nameEn, catVal),
            ilike(categories.nameHi, catVal)
          )
        )
        .limit(1);

      if (matchedCat.length > 0) {
        conditions.push(eq(professionals.categoryId, matchedCat[0].id));
      } else if (/^\d+$/.test(catVal)) {
        conditions.push(eq(professionals.categoryId, Number(catVal)));
      }
    }

    if (filters.occupation && filters.occupation.trim()) {
      const occVal = filters.occupation.trim();
      const matchedOcc = await db
        .select({ id: occupations.id })
        .from(occupations)
        .where(
          or(
            eq(occupations.slug, occVal),
            ilike(occupations.nameEn, occVal),
            ilike(occupations.nameHi, occVal)
          )
        )
        .limit(1);

      if (matchedOcc.length > 0) {
        conditions.push(eq(professionals.occupationId, matchedOcc[0].id));
      } else if (/^\d+$/.test(occVal)) {
        conditions.push(eq(professionals.occupationId, Number(occVal)));
      }
    }

    if (cleanQuery) {
      const pattern = `%${cleanQuery}%`;
      conditions.push(
        or(
          ilike(professionals.fullName, pattern),
          ilike(professionals.skills, pattern),
          ilike(professionals.serviceDescription, pattern),
          ilike(occupations.nameEn, pattern),
          ilike(occupations.nameHi, pattern),
          ilike(occupations.keywords, pattern),
          ilike(categories.nameEn, pattern),
          ilike(categories.nameHi, pattern),
          ilike(professionals.city, pattern),
          ilike(professionals.locality, pattern),
          ilike(professionals.pinCode, pattern)
        )!
      );
    }

    let orderClause = [desc(professionals.isFeatured), desc(professionals.ratingAvg), desc(professionals.experienceYears)];
    if (filters.sort === 'experience') {
      orderClause = [desc(professionals.experienceYears), desc(professionals.ratingAvg)];
    } else if (filters.sort === 'newest') {
      orderClause = [desc(professionals.createdAt)];
    }

    const rows = await db
      .select({
        id: professionals.id,
        fullName: professionals.fullName,
        photoUrl: professionals.photoUrl,
        city: professionals.city,
        locality: professionals.locality,
        pinCode: professionals.pinCode,
        experienceYears: professionals.experienceYears,
        skills: professionals.skills,
        qualification: professionals.qualification,
        serviceDescription: professionals.serviceDescription,
        expectedCharges: professionals.expectedCharges,
        workingHours: professionals.workingHours,
        mobile: professionals.mobile,
        whatsapp: professionals.whatsapp,
        email: professionals.email,
        isVerified: professionals.isVerified,
        isFeatured: professionals.isFeatured,
        ratingAvg: professionals.ratingAvg,
        reviewCount: professionals.reviewCount,
        occupationId: professionals.occupationId,
        occupationSlug: occupations.slug,
        occupationNameEn: occupations.nameEn,
        occupationNameHi: occupations.nameHi,
        categoryId: professionals.categoryId,
        categorySlug: categories.slug,
        categoryNameEn: categories.nameEn,
        categoryNameHi: categories.nameHi,
      })
      .from(professionals)
      .innerJoin(occupations, eq(professionals.occupationId, occupations.id))
      .innerJoin(categories, eq(professionals.categoryId, categories.id))
      .where(and(...conditions))
      .orderBy(...orderClause)
      .limit(60);

    return rows;
  } catch (error) {
    console.error('Database search failed:', error);
    throw new Error('Failed to search professionals.', { cause: error });
  }
}

export async function getProfessionalById(id: number) {
  try {
    await ensureSeeded();

    const rows = await db
      .select({
        id: professionals.id,
        userId: professionals.userId,
        fullName: professionals.fullName,
        photoUrl: professionals.photoUrl,
        mobile: professionals.mobile,
        whatsapp: professionals.whatsapp,
        email: professionals.email,
        city: professionals.city,
        locality: professionals.locality,
        fullAddress: professionals.fullAddress,
        pinCode: professionals.pinCode,
        experienceYears: professionals.experienceYears,
        skills: professionals.skills,
        qualification: professionals.qualification,
        serviceDescription: professionals.serviceDescription,
        expectedCharges: professionals.expectedCharges,
        workingHours: professionals.workingHours,
        status: professionals.status,
        isVerified: professionals.isVerified,
        isFeatured: professionals.isFeatured,
        ratingAvg: professionals.ratingAvg,
        reviewCount: professionals.reviewCount,
        createdAt: professionals.createdAt,
        occupationId: professionals.occupationId,
        occupationSlug: occupations.slug,
        occupationNameEn: occupations.nameEn,
        occupationNameHi: occupations.nameHi,
        categoryId: professionals.categoryId,
        categorySlug: categories.slug,
        categoryNameEn: categories.nameEn,
        categoryNameHi: categories.nameHi,
      })
      .from(professionals)
      .innerJoin(occupations, eq(professionals.occupationId, occupations.id))
      .innerJoin(categories, eq(professionals.categoryId, categories.id))
      .where(eq(professionals.id, id))
      .limit(1);

    if (rows.length === 0) return null;

    const proReviews = await db
      .select({
        id: reviews.id,
        customerName: reviews.customerName,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .where(and(eq(reviews.professionalId, id), eq(reviews.status, 'published')))
      .orderBy(desc(reviews.createdAt));

    return {
      ...rows[0],
      reviews: proReviews,
    };
  } catch (error) {
    console.error('Failed to get professional details:', error);
    throw new Error('Failed to load professional profile.', { cause: error });
  }
}

export async function getSuggestions(q: string) {
  try {
    await ensureSeeded();
    const term = q.trim();
    if (!term) {
      return { occupations: [], cities: [], professionals: [] };
    }

    const pattern = `%${term}%`;

    const [matchedOccs, matchedPros, matchedCities] = await Promise.all([
      db
        .select({
          id: occupations.id,
          slug: occupations.slug,
          nameEn: occupations.nameEn,
          nameHi: occupations.nameHi,
          categoryId: occupations.categoryId,
        })
        .from(occupations)
        .where(
          or(
            ilike(occupations.nameEn, pattern),
            ilike(occupations.nameHi, pattern),
            ilike(occupations.keywords, pattern)
          )
        )
        .limit(8),
      db
        .select({
          id: professionals.id,
          fullName: professionals.fullName,
          city: professionals.city,
          occupationNameEn: occupations.nameEn,
          occupationNameHi: occupations.nameHi,
        })
        .from(professionals)
        .innerJoin(occupations, eq(professionals.occupationId, occupations.id))
        .where(
          and(
            eq(professionals.status, 'approved'),
            or(
              ilike(professionals.fullName, pattern),
              ilike(professionals.skills, pattern),
              ilike(occupations.nameEn, pattern),
              ilike(occupations.nameHi, pattern)
            )
          )
        )
        .limit(5),
      db
        .selectDistinct({ city: professionals.city })
        .from(professionals)
        .where(
          and(
            eq(professionals.status, 'approved'),
            or(
              ilike(professionals.city, pattern),
              ilike(professionals.locality, pattern),
              ilike(professionals.pinCode, pattern)
            )
          )
        )
        .limit(6),
    ]);

    return {
      occupations: matchedOccs,
      professionals: matchedPros,
      cities: matchedCities.map((c) => c.city),
    };
  } catch (error) {
    console.error('Suggestion query failed:', error);
    throw new Error('Failed to load search suggestions.', { cause: error });
  }
}

export async function getUserDashboardData(userId: number) {
  try {
    const [favRows, sentEnquiries, searchRows, myProRows] = await Promise.all([
      db
        .select({
          favoriteId: favorites.id,
          id: professionals.id,
          fullName: professionals.fullName,
          city: professionals.city,
          locality: professionals.locality,
          expectedCharges: professionals.expectedCharges,
          isVerified: professionals.isVerified,
          ratingAvg: professionals.ratingAvg,
          reviewCount: professionals.reviewCount,
          occupationNameEn: occupations.nameEn,
          occupationNameHi: occupations.nameHi,
        })
        .from(favorites)
        .innerJoin(professionals, eq(favorites.professionalId, professionals.id))
        .innerJoin(occupations, eq(professionals.occupationId, occupations.id))
        .where(eq(favorites.userId, userId))
        .orderBy(desc(favorites.createdAt)),
      db
        .select({
          id: enquiries.id,
          professionalId: enquiries.professionalId,
          professionalName: professionals.fullName,
          occupationNameEn: occupations.nameEn,
          occupationNameHi: occupations.nameHi,
          message: enquiries.message,
          status: enquiries.status,
          createdAt: enquiries.createdAt,
        })
        .from(enquiries)
        .innerJoin(professionals, eq(enquiries.professionalId, professionals.id))
        .innerJoin(occupations, eq(professionals.occupationId, occupations.id))
        .where(eq(enquiries.customerId, userId))
        .orderBy(desc(enquiries.createdAt)),
      db
        .select()
        .from(recentSearches)
        .where(eq(recentSearches.userId, userId))
        .orderBy(desc(recentSearches.createdAt))
        .limit(10),
      db
        .select()
        .from(professionals)
        .where(eq(professionals.userId, userId))
        .limit(1),
    ]);

    return {
      favorites: favRows,
      enquiries: sentEnquiries,
      recentSearches: searchRows,
      professionalProfile: myProRows[0] || null,
    };
  } catch (error) {
    console.error('Dashboard query failed:', error);
    throw new Error('Failed to load user dashboard.', { cause: error });
  }
}

export async function getAdminOverview() {
  try {
    await ensureSeeded();

    const [
      [totalPros],
      [pendingPros],
      [verifiedPros],
      [totalCustomers],
      [totalOccs],
      [totalCats],
      [totalEnquiries],
      [openReports],
      [unreadContacts],
      cityBreakdown,
      categoryBreakdown,
    ] = await Promise.all([
      db.select({ value: count() }).from(professionals),
      db
        .select({ value: count() })
        .from(professionals)
        .where(eq(professionals.status, 'pending')),
      db
        .select({ value: count() })
        .from(professionals)
        .where(eq(professionals.isVerified, true)),
      db
        .select({ value: count() })
        .from(users)
        .where(eq(users.role, 'customer')),
      db.select({ value: count() }).from(occupations),
      db.select({ value: count() }).from(categories),
      db.select({ value: count() }).from(enquiries),
      db
        .select({ value: count() })
        .from(reports)
        .where(eq(reports.status, 'open')),
      db
        .select({ value: count() })
        .from(contactMessages)
        .where(eq(contactMessages.status, 'unread')),
      db
        .select({
          city: professionals.city,
          count: count(),
        })
        .from(professionals)
        .groupBy(professionals.city)
        .orderBy(desc(count()))
        .limit(8),
      db
        .select({
          categoryName: categories.nameEn,
          count: count(),
        })
        .from(professionals)
        .innerJoin(categories, eq(professionals.categoryId, categories.id))
        .groupBy(categories.nameEn)
        .orderBy(desc(count()))
        .limit(8),
    ]);

    return {
      metrics: {
        totalProfessionals: Number(totalPros?.value || 0),
        pendingApprovals: Number(pendingPros?.value || 0),
        verifiedProfessionals: Number(verifiedPros?.value || 0),
        totalCustomers: Number(totalCustomers?.value || 0),
        totalOccupations: Number(totalOccs?.value || 0),
        totalCategories: Number(totalCats?.value || 0),
        totalEnquiries: Number(totalEnquiries?.value || 0),
        openReports: Number(openReports?.value || 0),
        unreadContacts: Number(unreadContacts?.value || 0),
      },
      cityBreakdown: cityBreakdown.map((r) => ({ city: r.city, count: Number(r.count) })),
      categoryBreakdown: categoryBreakdown.map((r) => ({
        categoryName: r.categoryName,
        count: Number(r.count),
      })),
    };
  } catch (error) {
    console.error('Admin overview query failed:', error);
    throw new Error('Failed to load admin overview.', { cause: error });
  }
}
