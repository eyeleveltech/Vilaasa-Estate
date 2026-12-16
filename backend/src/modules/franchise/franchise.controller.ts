import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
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
