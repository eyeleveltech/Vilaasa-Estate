import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import slugify from "slugify";
import { prisma } from "../../config/db";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";
import { asyncHandler } from "../../utils/asyncHandler";

const JSON_COLUMNS = new Set([
  "heroMetrics",
  "blueprintMetrics",
  "ecosystemCards",
  "benefitCards",
  "sectionVisibility",
  "galleryImages",
  "cardBullets",
  "attractionHooks",
  "operatingModels",
  "investmentModule",
  "aboutSection",
  "productsServices",
  "faqs",
  "statBoxes",
]);

const sanitizeFranchisePageData = (raw: Record<string, unknown>) => {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (
      key === "id" ||
      key === "propertyId" ||
      key === "createdAt" ||
      key === "updatedAt"
    ) {
      continue;
    }
    if (value === undefined) continue;
    if (JSON_COLUMNS.has(key) && value === null) {
      cleaned[key] = Prisma.DbNull;
      continue;
    }
    cleaned[key] = value;
  }
  return cleaned;
};

/**
 * @desc    Get franchise page content by property ID or slug
 * @route   GET /api/v1/franchise/:propertyId/page
 * @access  Public
 */
export const getFranchisePage = asyncHandler(
  async (req: Request, res: Response) => {
    const { propertyId } = req.params;

    // Resolve property by ID or Slug
    const property = await prisma.property.findFirst({
      where: {
        OR: [{ id: propertyId }, { slug: propertyId }],
      },
      select: { id: true, name: true, slug: true },
    });

    if (!property) {
      throw ApiError.notFound("Franchise property not found");
    }

    const page = await prisma.franchisePage.findUnique({
      where: { propertyId: property.id },
    });

    return res.status(200).json(
      ApiResponse.ok(page || null, "Franchise page content retrieved successfully"),
    );
  },
);

/**
 * @desc    Upsert franchise page content
 * @route   PUT /api/v1/franchise/:propertyId/page
 * @access  Protected (SUPER_ADMIN only)
 */
export const upsertFranchisePage = asyncHandler(
  async (req: Request, res: Response) => {
    const { propertyId } = req.params;
    const data = req.body;

    // Resolve property
    const property = await prisma.property.findFirst({
      where: {
        OR: [{ id: propertyId }, { slug: propertyId }],
      },
      select: { id: true },
    });

    if (!property) {
      throw ApiError.notFound("Franchise property not found");
    }

    // Clean data (prevent id/propertyId collisions and map JS null -> Prisma.DbNull for Json columns)
    const updateData = sanitizeFranchisePageData(
      (data || {}) as Record<string, unknown>,
    );

    const page = await prisma.franchisePage.upsert({
      where: { propertyId: property.id },
      update: updateData,
      create: {
        propertyId: property.id,
        ...updateData,
      },
    });

    return res.status(200).json(
      ApiResponse.ok(page, "Franchise page content saved successfully"),
    );
  },
);

/**
 * @desc    Duplicate a franchise (Property + FranchisePage) into "<name> (copy)" with unique slug.
 *          Gallery is NOT copied. isComingSoon is copied as-is.
 * @route   POST /api/v1/franchise/:propertyId/duplicate
 * @access  Protected (SUPER_ADMIN only)
 */
export const duplicateFranchise = asyncHandler(
  async (req: Request, res: Response) => {
    const { propertyId } = req.params;

    const source = await prisma.property.findFirst({
      where: {
        OR: [{ id: propertyId }, { slug: propertyId }],
        type: "FRANCHISE",
        isDeleted: false,
      },
      include: {
        location: true,
        franchisePage: true,
      },
    });

    if (!source) {
      throw ApiError.notFound("Franchise property not found");
    }

    const baseCopyName = `${source.name} (copy)`;
    let copyName = baseCopyName;
    let nameCounter = 2;
    while (
      await prisma.property.findFirst({
        where: { name: { equals: copyName, mode: "insensitive" }, isDeleted: false },
        select: { id: true },
      })
    ) {
      copyName = `${source.name} (copy ${nameCounter})`;
      nameCounter++;
    }

    const baseSlug = slugify(copyName, { lower: true, strict: true, trim: true }) || `franchise-${Date.now()}`;
    let uniqueSlug = baseSlug;
    let slugCounter = 2;
    while (await prisma.property.findUnique({ where: { slug: uniqueSlug }, select: { id: true } })) {
      uniqueSlug = `${baseSlug}-${slugCounter}`;
      slugCounter++;
    }

    const created = await prisma.$transaction(async (tx) => {
      const location = await tx.location.create({
        data: {
          city: source.location?.city || "Multiple Locations",
          country: source.location?.country || "India",
          community: source.location?.community,
          addressLine: source.location?.addressLine,
          postalCode: source.location?.postalCode,
          latitude: source.location?.latitude,
          longitude: source.location?.longitude,
          googleMapUrl: source.location?.googleMapUrl,
          mapEmbedUrl: source.location?.mapEmbedUrl,
        },
      });

      const newProp = await tx.property.create({
        data: {
          name: copyName,
          slug: uniqueSlug,
          type: "FRANCHISE",
          customType: source.customType,
          tagline: source.tagline,
          description: source.description,
          price: source.price,
          priceOnApplication: source.priceOnApplication,
          currency: source.currency,
          status: source.status,
          franchiseModel: source.franchiseModel,
          minTicketSize: source.minTicketSize,
          totalProjectCost: source.totalProjectCost,
          paybackPeriodYears: source.paybackPeriodYears,
          lockInPeriodYears: source.lockInPeriodYears,
          expectedAnnualRoi: source.expectedAnnualRoi,
          rentalYieldPercent: source.rentalYieldPercent,
          yieldPayoutFrequency: source.yieldPayoutFrequency,
          brochureUrl: source.brochureUrl,
          sectionVisibility:
            source.sectionVisibility === null
              ? Prisma.DbNull
              : (source.sectionVisibility as Prisma.InputJsonValue),
          locationId: location.id,
          adminId: req.user?.id || source.adminId,
        },
      });

      let newPage = null;
      if (source.franchisePage) {
        const cleanedPage = sanitizeFranchisePageData(
          source.franchisePage as unknown as Record<string, unknown>,
        );
        cleanedPage.pageTitle = copyName;
        cleanedPage.mainHeadline = copyName;
        // Gallery is NOT copied; isComingSoon is copied as-is
        cleanedPage.heroImage = null;
        cleanedPage.galleryImages = [];

        newPage = await tx.franchisePage.create({
          data: {
            propertyId: newProp.id,
            ...cleanedPage,
          },
        });
      }

      return { ...newProp, location, franchisePage: newPage };
    });

    return res.status(201).json(
      ApiResponse.created(created, "Franchise duplicated successfully"),
    );
  },
);
