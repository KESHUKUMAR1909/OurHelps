import { Filter } from 'mongodb';
import { getCollections, ProfessionalDoc } from './index.js';
import { ensureSeeded } from './seed.js';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseSearchQuery(rawQuery: string, explicitCity: string) {
  let cleanQuery = rawQuery.trim();
  let inferredCity = explicitCity.trim();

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
    const cols = await getCollections();

    const [
      allCategories,
      allOccupations,
      contentRows,
      activeAds,
      approvedPros,
    ] = await Promise.all([
      cols.categories.find({}).sort({ sortOrder: 1, id: 1 }).toArray(),
      cols.occupations.find({}).sort({ nameEn: 1 }).toArray(),
      cols.siteContent.find({}).toArray(),
      cols.advertisements.find({ isActive: true }).sort({ priority: 1, id: -1 }).toArray(),
      cols.professionals
        .find(
          { status: 'approved' },
          { projection: { categoryId: 1, city: 1, _id: 0 } }
        )
        .toArray(),
    ]);

    const catProMap = new Map<number, number>();
    const citySet = new Set<string>();
    for (const pro of approvedPros) {
      catProMap.set(pro.categoryId, (catProMap.get(pro.categoryId) || 0) + 1);
      if (pro.city) citySet.add(pro.city);
    }

    const occCountByCat = new Map<number, number>();
    for (const occ of allOccupations) {
      occCountByCat.set(occ.categoryId, (occCountByCat.get(occ.categoryId) || 0) + 1);
    }

    const enrichedCategories = allCategories.map(({ _id, ...cat }) => ({
      ...cat,
      occupationCount: occCountByCat.get(cat.id) || 0,
      professionalCount: catProMap.get(cat.id) || 0,
    }));

    const contentMap: Record<string, { en: string; hi: string }> = {};
    for (const item of contentRows) {
      contentMap[item.key] = { en: item.valueEn, hi: item.valueHi };
    }

    const cleanOccupations = allOccupations.map(({ _id, ...o }) => o);
    const cleanAds = activeAds
      .map(({ _id, ...a }) => ({
        ...a,
        priority: typeof a.priority === 'number' ? a.priority : 10,
      }))
      .sort((a, b) => a.priority - b.priority || b.id - a.id);
    const cities = Array.from(citySet).sort();

    return {
      categories: enrichedCategories,
      occupations: cleanOccupations,
      popularOccupations: cleanOccupations.filter((o) => o.isPopular),
      content: contentMap,
      advertisements: cleanAds,
      cities,
      stats: {
        totalCategories: allCategories.length,
        totalOccupations: allOccupations.length,
        totalProfessionals: approvedPros.length,
        totalCities: cities.length,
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
  featuredOnly?: boolean;
  minRating?: number;
  minExperience?: number;
  sort?: string;
}

export async function searchProfessionals(filters: SearchFilters) {
  try {
    await ensureSeeded();
    const cols = await getCollections();

    const { cleanQuery, inferredCity } = parseSearchQuery(
      filters.q || '',
      filters.city || ''
    );

    const [allCategories, allOccupations] = await Promise.all([
      cols.categories.find({}).toArray(),
      cols.occupations.find({}).toArray(),
    ]);

    const catById = new Map(allCategories.map((c) => [c.id, c]));
    const occById = new Map(allOccupations.map((o) => [o.id, o]));

    const andConditions: Filter<ProfessionalDoc>[] = [{ status: 'approved' }];

    if (filters.verifiedOnly) {
      andConditions.push({ isVerified: true });
    }

    if (filters.featuredOnly) {
      andConditions.push({ isFeatured: true });
    }

    if (filters.minRating && filters.minRating > 0) {
      andConditions.push({ ratingAvg: { $gte: filters.minRating } });
    }

    if (filters.minExperience && filters.minExperience > 0) {
      andConditions.push({ experienceYears: { $gte: filters.minExperience } });
    }

    if (filters.pinCode && filters.pinCode.trim()) {
      const pinRegex = new RegExp(escapeRegex(filters.pinCode.trim()), 'i');
      andConditions.push({ pinCode: pinRegex });
    }

    if (inferredCity) {
      const cityRegex = new RegExp(escapeRegex(inferredCity), 'i');
      andConditions.push({
        $or: [
          { city: cityRegex },
          { locality: cityRegex },
          { pinCode: cityRegex },
          { fullAddress: cityRegex },
        ],
      });
    }

    if (filters.category && filters.category.trim()) {
      const catVal = filters.category.trim().toLowerCase();
      const matchedCat = allCategories.find(
        (c) =>
          c.slug.toLowerCase() === catVal ||
          c.nameEn.toLowerCase() === catVal ||
          c.nameHi.toLowerCase() === catVal
      );
      if (matchedCat) {
        andConditions.push({ categoryId: matchedCat.id });
      } else if (/^\d+$/.test(catVal)) {
        andConditions.push({ categoryId: Number(catVal) });
      }
    }

    if (filters.occupation && filters.occupation.trim()) {
      const occVal = filters.occupation.trim().toLowerCase();
      const matchedOcc = allOccupations.find(
        (o) =>
          o.slug.toLowerCase() === occVal ||
          o.nameEn.toLowerCase() === occVal ||
          o.nameHi.toLowerCase() === occVal
      );
      if (matchedOcc) {
        andConditions.push({ occupationId: matchedOcc.id });
      } else if (/^\d+$/.test(occVal)) {
        andConditions.push({ occupationId: Number(occVal) });
      }
    }

    if (cleanQuery) {
      const qRegex = new RegExp(escapeRegex(cleanQuery), 'i');
      const matchingCatIds = allCategories
        .filter((c) => qRegex.test(c.nameEn) || qRegex.test(c.nameHi))
        .map((c) => c.id);
      const matchingOccIds = allOccupations
        .filter(
          (o) =>
            qRegex.test(o.nameEn) ||
            qRegex.test(o.nameHi) ||
            qRegex.test(o.keywords)
        )
        .map((o) => o.id);

      const orClauses: Filter<ProfessionalDoc>[] = [
        { fullName: qRegex },
        { skills: qRegex },
        { serviceDescription: qRegex },
        { city: qRegex },
        { locality: qRegex },
        { pinCode: qRegex },
      ];
      if (matchingOccIds.length > 0) {
        orClauses.push({ occupationId: { $in: matchingOccIds } });
      }
      if (matchingCatIds.length > 0) {
        orClauses.push({ categoryId: { $in: matchingCatIds } });
      }
      andConditions.push({ $or: orClauses });
    }

    let sortSpec: Record<string, 1 | -1> = {
      isFeatured: -1,
      ratingAvg: -1,
      experienceYears: -1,
    };
    if (filters.sort === 'experience') {
      sortSpec = { experienceYears: -1, ratingAvg: -1 };
    } else if (filters.sort === 'newest') {
      sortSpec = { createdAt: -1 };
    }

    const rows = await cols.professionals
      .find({ $and: andConditions })
      .sort(sortSpec)
      .limit(60)
      .toArray();

    return rows.map((p) => {
      const occ = occById.get(p.occupationId);
      const cat = catById.get(p.categoryId);
      return {
        id: p.id,
        fullName: p.fullName,
        photoUrl: p.photoUrl,
        city: p.city,
        locality: p.locality,
        pinCode: p.pinCode,
        experienceYears: p.experienceYears,
        skills: p.skills,
        qualification: p.qualification,
        serviceDescription: p.serviceDescription,
        expectedCharges: p.expectedCharges,
        workingHours: p.workingHours,
        serviceModes: p.serviceModes || 'On-Site / Home Visit',
        languagesSpoken: p.languagesSpoken || 'Hindi, English',
        isAvailable: p.isAvailable !== false,
        mobile: p.mobile,
        whatsapp: p.whatsapp,
        email: p.email,
        isVerified: p.isVerified,
        isFeatured: p.isFeatured,
        ratingAvg: p.ratingAvg,
        reviewCount: p.reviewCount,
        occupationId: p.occupationId,
        occupationSlug: occ?.slug || '',
        occupationNameEn: occ?.nameEn || '',
        occupationNameHi: occ?.nameHi || '',
        categoryId: p.categoryId,
        categorySlug: cat?.slug || '',
        categoryNameEn: cat?.nameEn || '',
        categoryNameHi: cat?.nameHi || '',
      };
    });
  } catch (error) {
    console.error('Database search failed:', error);
    throw new Error('Failed to search professionals.', { cause: error });
  }
}

export async function getProfessionalById(id: number) {
  try {
    await ensureSeeded();
    const cols = await getCollections();

    const pro = await cols.professionals.findOne({ id });
    if (!pro) return null;

    const [occ, cat, proReviews] = await Promise.all([
      cols.occupations.findOne({ id: pro.occupationId }),
      cols.categories.findOne({ id: pro.categoryId }),
      cols.reviews
        .find({ professionalId: id, status: 'published' })
        .sort({ createdAt: -1 })
        .toArray(),
    ]);

    return {
      id: pro.id,
      userId: pro.userId,
      fullName: pro.fullName,
      photoUrl: pro.photoUrl,
      mobile: pro.mobile,
      whatsapp: pro.whatsapp,
      email: pro.email,
      city: pro.city,
      locality: pro.locality,
      fullAddress: pro.fullAddress,
      pinCode: pro.pinCode,
      experienceYears: pro.experienceYears,
      skills: pro.skills,
      qualification: pro.qualification,
      serviceDescription: pro.serviceDescription,
      expectedCharges: pro.expectedCharges,
      workingHours: pro.workingHours,
      serviceModes: pro.serviceModes || 'On-Site / Home Visit',
      languagesSpoken: pro.languagesSpoken || 'Hindi, English',
      isAvailable: pro.isAvailable !== false,
      status: pro.status,
      isVerified: pro.isVerified,
      isFeatured: pro.isFeatured,
      ratingAvg: pro.ratingAvg,
      reviewCount: pro.reviewCount,
      createdAt: pro.createdAt,
      occupationId: pro.occupationId,
      occupationSlug: occ?.slug || '',
      occupationNameEn: occ?.nameEn || '',
      occupationNameHi: occ?.nameHi || '',
      categoryId: pro.categoryId,
      categorySlug: cat?.slug || '',
      categoryNameEn: cat?.nameEn || '',
      categoryNameHi: cat?.nameHi || '',
      reviews: proReviews.map((r) => ({
        id: r.id,
        customerName: r.customerName,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
      })),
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

    const cols = await getCollections();
    const regex = new RegExp(escapeRegex(term), 'i');

    const [matchedOccs, allOccs, approvedPros] = await Promise.all([
      cols.occupations
        .find({
          $or: [{ nameEn: regex }, { nameHi: regex }, { keywords: regex }],
        })
        .limit(8)
        .toArray(),
      cols.occupations.find({}).toArray(),
      cols.professionals.find({ status: 'approved' }).toArray(),
    ]);

    const occMap = new Map(allOccs.map((o) => [o.id, o]));

    const matchedPros = approvedPros
      .filter((p) => {
        const occ = occMap.get(p.occupationId);
        return (
          regex.test(p.fullName) ||
          regex.test(p.skills) ||
          (occ && (regex.test(occ.nameEn) || regex.test(occ.nameHi)))
        );
      })
      .slice(0, 5)
      .map((p) => {
        const occ = occMap.get(p.occupationId);
        return {
          id: p.id,
          fullName: p.fullName,
          city: p.city,
          occupationNameEn: occ?.nameEn || '',
          occupationNameHi: occ?.nameHi || '',
        };
      });

    const citySet = new Set<string>();
    for (const p of approvedPros) {
      if (regex.test(p.city) || regex.test(p.locality) || regex.test(p.pinCode)) {
        citySet.add(p.city);
      }
    }

    return {
      occupations: matchedOccs.map((o) => ({
        id: o.id,
        slug: o.slug,
        nameEn: o.nameEn,
        nameHi: o.nameHi,
        categoryId: o.categoryId,
      })),
      professionals: matchedPros,
      cities: Array.from(citySet).slice(0, 6),
    };
  } catch (error) {
    console.error('Suggestion query failed:', error);
    throw new Error('Failed to load search suggestions.', { cause: error });
  }
}

export async function getUserDashboardData(userId: number) {
  try {
    const cols = await getCollections();
    const [favRows, sentEnquiries, searchRows, myPro, allPros, allOccs] =
      await Promise.all([
        cols.favorites.find({ userId }).sort({ createdAt: -1 }).toArray(),
        cols.enquiries
          .find({ customerId: userId })
          .sort({ createdAt: -1 })
          .toArray(),
        cols.recentSearches
          .find({ userId })
          .sort({ createdAt: -1 })
          .limit(10)
          .toArray(),
        cols.professionals.findOne({ userId }),
        cols.professionals.find({}).toArray(),
        cols.occupations.find({}).toArray(),
      ]);

    const proMap = new Map(allPros.map((p) => [p.id, p]));
    const occMap = new Map(allOccs.map((o) => [o.id, o]));

    const favorites = favRows
      .map((fav) => {
        const pro = proMap.get(fav.professionalId);
        if (!pro) return null;
        const occ = occMap.get(pro.occupationId);
        return {
          favoriteId: fav.id,
          id: pro.id,
          fullName: pro.fullName,
          city: pro.city,
          locality: pro.locality,
          expectedCharges: pro.expectedCharges,
          isVerified: pro.isVerified,
          ratingAvg: pro.ratingAvg,
          reviewCount: pro.reviewCount,
          occupationNameEn: occ?.nameEn || '',
          occupationNameHi: occ?.nameHi || '',
        };
      })
      .filter(Boolean);

    const enquiries = sentEnquiries
      .map((enq) => {
        const pro = proMap.get(enq.professionalId);
        if (!pro) return null;
        const occ = occMap.get(pro.occupationId);
        return {
          id: enq.id,
          professionalId: enq.professionalId,
          professionalName: pro.fullName,
          occupationNameEn: occ?.nameEn || '',
          occupationNameHi: occ?.nameHi || '',
          message: enq.message,
          status: enq.status,
          createdAt: enq.createdAt,
        };
      })
      .filter(Boolean);

    return {
      favorites,
      enquiries,
      recentSearches: searchRows.map(({ _id, ...s }) => s),
      professionalProfile: myPro
        ? {
            id: myPro.id,
            fullName: myPro.fullName,
            status: myPro.status,
            isVerified: myPro.isVerified,
          }
        : null,
    };
  } catch (error) {
    console.error('Dashboard query failed:', error);
    throw new Error('Failed to load user dashboard.', { cause: error });
  }
}

export async function getAdminOverview() {
  try {
    await ensureSeeded();
    const cols = await getCollections();

    const [
      totalPros,
      pendingPros,
      verifiedPros,
      totalCustomers,
      totalOccs,
      totalCats,
      totalEnquiries,
      openReports,
      unreadContacts,
      allPros,
      allCats,
    ] = await Promise.all([
      cols.professionals.countDocuments(),
      cols.professionals.countDocuments({ status: 'pending' }),
      cols.professionals.countDocuments({ isVerified: true }),
      cols.users.countDocuments({ role: 'customer' }),
      cols.occupations.countDocuments(),
      cols.categories.countDocuments(),
      cols.enquiries.countDocuments(),
      cols.reports.countDocuments({ status: 'open' }),
      cols.contactMessages.countDocuments({ status: 'unread' }),
      cols.professionals
        .find({}, { projection: { city: 1, categoryId: 1, _id: 0 } })
        .toArray(),
      cols.categories
        .find({}, { projection: { id: 1, nameEn: 1, _id: 0 } })
        .toArray(),
    ]);

    const cityCountMap = new Map<string, number>();
    const catCountMap = new Map<number, number>();
    for (const p of allPros) {
      if (p.city) cityCountMap.set(p.city, (cityCountMap.get(p.city) || 0) + 1);
      catCountMap.set(p.categoryId, (catCountMap.get(p.categoryId) || 0) + 1);
    }

    const catNameMap = new Map(allCats.map((c) => [c.id, c.nameEn]));

    const cityBreakdown = Array.from(cityCountMap.entries())
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const categoryBreakdown = Array.from(catCountMap.entries())
      .map(([catId, count]) => ({
        categoryName: catNameMap.get(catId) || 'Other',
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    return {
      metrics: {
        totalProfessionals: totalPros,
        pendingApprovals: pendingPros,
        verifiedProfessionals: verifiedPros,
        totalCustomers,
        totalOccupations: totalOccs,
        totalCategories: totalCats,
        totalEnquiries,
        openReports,
        unreadContacts,
      },
      cityBreakdown,
      categoryBreakdown,
    };
  } catch (error) {
    console.error('Admin overview query failed:', error);
    throw new Error('Failed to load admin overview.', { cause: error });
  }
}
