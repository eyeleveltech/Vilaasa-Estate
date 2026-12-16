import { Request, Response } from "express";
import { Prisma, Role } from "@prisma/client";
import { prisma } from "../../config/db";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  CreateInquiryInput,
  UpdateInquiryStatusInput,
  ScheduleFollowUpInput,
  InquiryFilterQuery,
} from "./inquiry.schema";
import * as emailService from "../../services/email.service";
const { sendInquiryConfirmationEmail } = emailService;

/**
 * @desc    Submit a new property / investment inquiry
 * @route   POST /api/v1/inquiries
 * @access  Public
 */
export const createInquiry = asyncHandler(
  async (req: Request, res: Response) => {
    const data = req.body as CreateInquiryInput;

    let resolvedPropertyId: string | undefined = undefined;
    let propertyName: string | undefined = undefined;
    if (data.propertyId) {
      const property = await prisma.property.findFirst({
        where: {
          OR: [
            { id: data.propertyId },
            { slug: data.propertyId },
          ],
        },
        select: { id: true, name: true },
      });
      if (property) {
        resolvedPropertyId = property.id;
        propertyName = property.name;
      }
    }

    const isViewUnlock = data.sendEmail === false || data.intent === "UNLOCK_VIEW";
    const timelineNote = isViewUnlock
      ? "Confidential Dossier Unlocked (View Only — No Email Sent)"
      : `Inquiry submitted via ${data.source.replace(/_/g, " ")}`;

    const inquiry = await prisma.inquiry.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        investmentType: data.investmentType,
        investmentRange: data.investmentRange,
        currency: data.currency,
        propertyId: resolvedPropertyId,
        source: data.source,
        utmSource: data.utmSource,
        utmMedium: data.utmMedium,
        utmCampaign: data.utmCampaign,
        franchiseModel: data.franchiseModel,
        ctaSource: data.ctaSource,
        assignedAgentId: req.user?.role === Role.CHANNEL_PARTNER ? req.user.id : undefined,
        notes: data.notes || (isViewUnlock ? "Confidential Dossier Unlocked" : undefined),
        timeline: {
          create: {
            fromStatus: null,
            toStatus: "NEW",
            note: timelineNote,
            changedById: req.user?.id || null,
          },
        },
      },
      include: {
        property: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        timeline: true,
      },
    });

    // Send confirmation email ONLY for deliberate inquiries, NEVER for view unlocks
    if (!isViewUnlock) {
      sendInquiryConfirmationEmail({
        name: inquiry.name,
        email: inquiry.email,
        investmentType: inquiry.investmentType,
        investmentRange: inquiry.investmentRange,
        propertyName,
        propertySlug: inquiry.property?.slug,
      }).catch((err) => console.error("Email dispatch failed:", err));
    }

    // Separate internal alert for franchise leads (never blocks the response)
    if (data.investmentType.toLowerCase() === "franchise") {
      Promise.resolve()
        .then(() =>
          emailService.franchiseLeadMailer.send({
            name: inquiry.name,
            email: inquiry.email,
            phone: inquiry.phone,
            franchiseName: propertyName || "General franchise inquiry",
            model: inquiry.franchiseModel || "GENERAL",
            source: inquiry.ctaSource || "contact_card",
            createdAt: inquiry.createdAt,
          }),
        )
        .catch((err) => console.error("Franchise admin alert failed:", err));
    }

    const responseMessage = isViewUnlock
      ? "Dossier unlocked successfully. Enjoy exploring the portfolio asset."
      : "Inquiry submitted successfully. Our luxury advisory team will contact you shortly.";

    return res.status(201).json(
      ApiResponse.created(
        inquiry,
        responseMessage,
      ),
    );
  },
);

/**
 * @desc    Get paginated inquiries list with filters
 * @route   GET /api/v1/inquiries
 * @access  Protected (Admin and Channel Partner)
 */
export const getInquiries = asyncHandler(
  async (req: Request, res: Response) => {
    const filters = req.query as unknown as InquiryFilterQuery;
    const {
      status,
      propertyId,
      source,
      investmentType,
      franchiseModel,
      ctaSource,
      search,
      page = 1,
      limit = 20,
    } = filters;

    const skip = (page - 1) * limit;

    const where: Prisma.InquiryWhereInput = {};

    // Channel Partner Data Isolation: Only show leads assigned to this partner
    if (req.user?.role === Role.CHANNEL_PARTNER && req.user) {
      where.assignedAgentId = req.user.id;
    }

    if (status) where.status = status;
    if (propertyId) where.propertyId = propertyId;
    if (source) where.source = source;
    if (investmentType) where.investmentType = investmentType;
    if (franchiseModel) where.franchiseModel = franchiseModel;
    if (ctaSource) where.ctaSource = ctaSource;

    if (search) {
      const searchConditions: Prisma.InquiryWhereInput[] = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
        {
          property: {
            name: { contains: search, mode: "insensitive" },
          },
        },
      ];
      if (where.assignedAgentId) {
        where.AND = [
          { assignedAgentId: where.assignedAgentId },
          { OR: searchConditions },
        ];
        delete where.assignedAgentId;
      } else {
        where.OR = searchConditions;
      }
    }

    const [total, inquiries] = await Promise.all([
      prisma.inquiry.count({ where }),
      prisma.inquiry.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          property: {
            select: {
              id: true,
              slug: true,
              name: true,
              price: true,
              currency: true,
              location: {
                select: {
                  city: true,
                  country: true,
                },
              },
              media: {
                where: { isFeatured: true },
                select: { url: true },
                take: 1,
              },
            },
          },
          assignedAgent: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          timeline: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return res.status(200).json(
      ApiResponse.ok(inquiries, "Inquiries retrieved successfully", {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      }),
    );
  },
);

/**
 * @desc    Get single inquiry with full CRM timeline history
 * @route   GET /api/v1/inquiries/:id
 * @access  Protected (Admin and Channel Partner)
 */
export const getInquiryById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const inquiry = await prisma.inquiry.findUnique({
      where: { id },
      include: {
        property: true,
        assignedAgent: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        timeline: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!inquiry) {
      throw ApiError.notFound(`Inquiry with id '${id}' not found`);
    }

    // Restrict Channel Partners to their assigned leads only
    if (
      req.user?.role === Role.CHANNEL_PARTNER &&
      inquiry.assignedAgentId !== req.user.id
    ) {
      throw ApiError.forbidden(
        "Access denied. You can only view leads assigned to your partner account.",
      );
    }

    return res.status(200).json(
      ApiResponse.ok(inquiry, "Inquiry details retrieved successfully"),
    );
  },
);

/**
 * @desc    Update inquiry status & assigned agent, recording timeline entry
 * @route   PATCH /api/v1/inquiries/:id/status
 * @access  Protected (Admin only)
 */
export const updateInquiryStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, assignedAgentId, notes } =
      req.body as UpdateInquiryStatusInput;

    const inquiry = await prisma.inquiry.findUnique({
      where: { id },
    });

    if (!inquiry) {
      throw ApiError.notFound(`Inquiry with id '${id}' not found`);
    }

    if (assignedAgentId) {
      const agent = await prisma.user.findUnique({
        where: { id: assignedAgentId },
      });
      if (!agent) {
        throw ApiError.badRequest(
          `Assigned agent with id '${assignedAgentId}' not found`,
        );
      }
    }

    // Record timeline transition if status changed or note provided
    const timelineEntry = await prisma.inquiryTimeline.create({
      data: {
        inquiryId: id,
        fromStatus: inquiry.status,
        toStatus: status,
        note: notes || `Status updated from ${inquiry.status} to ${status}`,
        changedById: req.user?.id || null,
      },
    });

    const updated = await prisma.inquiry.update({
      where: { id },
      data: {
        status,
        assignedAgentId,
        notes: notes !== undefined ? notes : inquiry.notes,
      },
      include: {
        property: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        assignedAgent: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        timeline: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return res.status(200).json(
      ApiResponse.ok(
        { inquiry: updated, timeline: timelineEntry },
        "Inquiry status updated successfully",
      ),
    );
  },
);

/**
 * @desc    Schedule next follow-up touchpoint date and notes
 * @route   PATCH /api/v1/inquiries/:id/follow-up
 * @access  Protected (Admin only)
 */
export const scheduleFollowUp = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const { followUpDate, followUpNotes } = req.body as ScheduleFollowUpInput;

    const inquiry = await prisma.inquiry.findUnique({
      where: { id },
    });

    if (!inquiry) {
      throw ApiError.notFound(`Inquiry with id '${id}' not found`);
    }

    const parsedDate = new Date(followUpDate);
    if (isNaN(parsedDate.getTime())) {
      throw ApiError.badRequest("Invalid follow-up date format");
    }

    // Record timeline entry for scheduled follow-up
    await prisma.inquiryTimeline.create({
      data: {
        inquiryId: id,
        fromStatus: inquiry.status,
        toStatus: inquiry.status,
        note: `Follow-up scheduled for ${parsedDate.toLocaleDateString()}${followUpNotes ? `: ${followUpNotes}` : ""}`,
        changedById: req.user?.id || null,
      },
    });

    const updated = await prisma.inquiry.update({
      where: { id },
      data: {
        followUpDate: parsedDate,
        followUpNotes,
      },
      include: {
        timeline: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return res.status(200).json(
      ApiResponse.ok(updated, "Follow-up scheduled successfully"),
    );
  },
);

/**
 * @desc    Get full CRM timeline for an inquiry
 * @route   GET /api/v1/inquiries/:id/timeline
 * @access  Protected (Admin and assigned Channel Partner)
 */
export const getInquiryTimeline = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const inquiry = await prisma.inquiry.findUnique({
      where: { id },
      select: { id: true, assignedAgentId: true },
    });

    if (!inquiry) {
      throw ApiError.notFound(`Inquiry with id '${id}' not found`);
    }

    // SEC-03 Fix: Restrict Channel Partners to timelines of their assigned leads only
    if (
      req.user?.role === Role.CHANNEL_PARTNER &&
      inquiry.assignedAgentId !== req.user.id
    ) {
      throw ApiError.forbidden(
        "Access denied. You can only view timelines for leads assigned to your partner account.",
      );
    }

    const timeline = await prisma.inquiryTimeline.findMany({
      where: { inquiryId: id },
      orderBy: { createdAt: "asc" },
    });

    return res.status(200).json(
      ApiResponse.ok(timeline, "Inquiry timeline retrieved successfully"),
    );
  },
);

/**
 * @desc    Get inquiry analytics & conversion KPIs
 * @route   GET /api/v1/inquiries/stats
 * @access  Protected (Super Admin & Channel Partner)
 */
export const getInquiryStats = asyncHandler(
  async (req: Request, res: Response) => {
    const isPartner = req.user?.role === Role.CHANNEL_PARTNER;
    const baseWhere: Prisma.InquiryWhereInput =
      isPartner && req.user ? { assignedAgentId: req.user.id } : {};

    const [
      totalInquiries,
      newInquiries,
      contactedInquiries,
      qualifiedInquiries,
      siteVisitsScheduled,
      negotiatingInquiries,
      closedWonInquiries,
      closedLostInquiries,
    ] = await Promise.all([
      prisma.inquiry.count({ where: baseWhere }),
      prisma.inquiry.count({ where: { ...baseWhere, status: "NEW" } }),
      prisma.inquiry.count({ where: { ...baseWhere, status: "CONTACTED" } }),
      prisma.inquiry.count({ where: { ...baseWhere, status: "QUALIFIED" } }),
      prisma.inquiry.count({ where: { ...baseWhere, status: "SITE_VISIT_SCHEDULED" } }),
      prisma.inquiry.count({ where: { ...baseWhere, status: "NEGOTIATING" } }),
      prisma.inquiry.count({ where: { ...baseWhere, status: "CLOSED_WON" } }),
      prisma.inquiry.count({ where: { ...baseWhere, status: "CLOSED_LOST" } }),
    ]);

    const conversionRate =
      totalInquiries > 0
        ? parseFloat(((closedWonInquiries / totalInquiries) * 100).toFixed(1))
        : 0;

    return res.status(200).json(
      ApiResponse.ok(
        {
          totalInquiries,
          newInquiries,
          contactedInquiries,
          qualifiedInquiries,
          siteVisitsScheduled,
          negotiatingInquiries,
          closedWonInquiries,
          closedLostInquiries,
          conversionRate,
        },
        "Inquiry statistics retrieved successfully",
      ),
    );
  },
);

/**
 * @desc    Silent audit log: Records property view from an active 2-hour OTP session
 * @route   POST /api/v1/inquiries/track-view
 * @access  Public (Session Lead)
 */
export const trackPropertyView = asyncHandler(
  async (req: Request, res: Response) => {
    const { propertyId, propertyName, email, phone, name } = req.body;

    if (!propertyId) {
      throw ApiError.badRequest("propertyId is required");
    }

    // 1. Resolve property
    const property = await prisma.property.findFirst({
      where: {
        OR: [{ id: propertyId }, { slug: propertyId }],
      },
      select: { id: true, name: true },
    });

    if (property) {
      // Increment total property views counter (SEC-08: catch & log floating promise failures)
      void prisma.property
        .update({
          where: { id: property.id },
          data: { views: { increment: 1 } },
        })
        .catch((err) => {
          console.error(
            `[TrackPropertyView] Failed to increment views for property '${property.id}':`,
            err,
          );
        });
    }

    // 2. If verified lead email exists, link activity to lead history
    if (email && property) {
      const existingInquiry = await prisma.inquiry.findFirst({
        where: { email },
        orderBy: { createdAt: "desc" },
      });

      if (existingInquiry) {
        // Append to lead timeline (SEC-08: catch & log floating promise failures)
        void prisma.inquiryTimeline
          .create({
            data: {
              inquiryId: existingInquiry.id,
              toStatus: existingInquiry.status,
              note: `VIP Client viewed portfolio asset: "${property.name}" during active 2-hour session`,
            },
          })
          .catch((err) => {
            console.error(
              `[TrackPropertyView] Failed to append timeline for inquiry '${existingInquiry.id}':`,
              err,
            );
          });
      }
    }

    return res.status(200).json(
      ApiResponse.ok(
        { tracked: true, propertyId: property?.id || propertyId },
        "Property view tracked successfully",
      ),
    );
  },
);

/**
 * @desc    Return distinct franchiseModel codes stored in Inquiry for dynamic Admin filter
 * @route   GET /api/v1/inquiries/franchise-models
 * @access  Protected (Super Admin & Channel Partner)
 */
export const getFranchiseModelOptions = asyncHandler(
  async (req: Request, res: Response) => {
    const isPartner = req.user?.role === Role.CHANNEL_PARTNER;
    const where: Prisma.InquiryWhereInput = {
      franchiseModel: { not: null },
      ...(isPartner && req.user ? { assignedAgentId: req.user.id } : {}),
    };

    const rows = await prisma.inquiry.findMany({
      where,
      select: { franchiseModel: true },
      distinct: ["franchiseModel"],
      orderBy: { franchiseModel: "asc" },
    });

    const models = rows
      .map((r) => r.franchiseModel)
      .filter((m): m is string => Boolean(m && m.trim()));

    return res.status(200).json(
      ApiResponse.ok(models, "Distinct franchise models retrieved successfully"),
    );
  },
);

