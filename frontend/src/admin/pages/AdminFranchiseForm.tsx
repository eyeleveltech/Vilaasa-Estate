import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams, useBlocker, Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { notifyFranchiseUpdated } from "@/hooks/useNewFranchise";
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Save,
  Sparkles,
  Layers,
  Table as TableIcon,
  BookOpen,
  PhoneCall,
  Image as ImageIcon,
  HelpCircle,
  ShieldCheck,
  Upload,
  Trash2,
  Plus,
  Star,
  PlayCircle,
  ExternalLink,
  AlertTriangle,
  Building2,
  BarChart3,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { Property, ApiResponse } from "../types/admin.types";
import {
  FranchisePageData,
  DEFAULT_PAGE_DATA,
  DEFAULT_FRANCHISE_SECTION_VISIBILITY,
  DEFAULT_INVESTMENT_MODULE,
  DEFAULT_OPERATING_MODELS,
  DEFAULT_ABOUT_SECTION,
  DEFAULT_PRODUCTS_SERVICES,
  GalleryItem,
  AttractionHook,
  OperatingModelCard,
  ProductServiceGroup,
  StatBoxItem,
  SupportCard,
  COMMON_ICONS,
  detectIconFromKeyword,
  normalizeFranchisePageData,
  prepareFranchisePagePayload,
} from "../lib/franchisePageHelpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DraftSaveBar } from "../components/DraftSaveBar";
import { BrochureUploader } from "../components/BrochureUploader";
import { FormSectionHeader } from "../components/FormSectionHeader";
import { UnsavedChangesDialog } from "../components/UnsavedChangesDialog";
import { useAdminDirtyForm } from "../contexts/AdminDirtyFormContext";
import { FranchiseTableBuilder } from "../components/FranchiseTableBuilder";
import { FranchiseFaqManager } from "../components/FranchiseFaqManager";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB

const QUICK_HOOK_PRESETS: Array<{ title: string; highlight: string }> = [
  { title: "High Returns", highlight: "Up to 24% p.a." },
  { title: "Minimum Payout Protection", highlight: "2% Monthly" },
  { title: "Your Returns Are Protected", highlight: "Minimum Protection" },
  { title: "As High As 24% Per Annum", highlight: "24% p.a." },
];

const toSlug = (text: string): string =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const MODEL_STARTER_CARDS: OperatingModelCard[] = [
  {
    id: "starter-primary",
    badge: "Primary",
    title: "Managed Model",
    subtitle: "Investor-owned, operator-managed",
    points: [
      "Investor owns the business asset while the brand runs end-to-end daily operations.",
      "Staffing, SOPs, training, procurement, and quality audits are managed centrally.",
      "Structured monthly payout protection with transparent operational reporting.",
    ],
  },
  {
    id: "starter-secondary",
    badge: "Details on request",
    title: "Operator Model",
    subtitle: "Investor-owned and operated under brand standards",
    body: "Detailed commercial terms for this operating model are shared directly on request.",
    tag: "Details on request",
    tagTone: "gold",
    detailsOnRequest: true,
    ctaLabel: "Request details",
    ctaInterest: "",
    points: [],
  },
];

const CMS_SECTIONS = [
  { id: "sec-card", visKey: null, label: "1. Brand & Card" },
  { id: "sec-hero", visKey: "sec-hero", label: "2. Hero & Hooks" },
  { id: "sec-stats", visKey: "sec-stats", label: "2B. Stat Boxes" },
  { id: "sec-operating-models", visKey: "sec-operating-models", label: "3. Models" },
  { id: "sec-investment-module", visKey: "sec-investment-module", label: "4. Investment Table" },
  { id: "sec-about-ps", visKey: "sec-about-ps", label: "5. About & P&S" },
  { id: "sec-contact", visKey: "sec-contact", label: "6. Contact" },
  { id: "sec-gallery", visKey: "sec-gallery", label: "7. Slideshow & Gallery" },
  { id: "sec-faqs", visKey: "sec-faqs", label: "8. FAQs" },
  { id: "sec-governance", visKey: "sec-governance", label: "9. Governance (Opt.)" },
] as const;

export const AdminFranchiseForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [loading, setLoading] = useState<boolean>(isEditMode);
  const [saving, setSaving] = useState<boolean>(false);
  const [uploadingGallery, setUploadingGallery] = useState<boolean>(false);
  const [uploadingLogo, setUploadingLogo] = useState<boolean>(false);
  const [pasteImageUrl, setPasteImageUrl] = useState<string>("");
  const [brandInput, setBrandInput] = useState<string>("");

  const [property, setProperty] = useState<Property | null>(null);
  const [pageData, setPageData] = useState<FranchisePageData>(DEFAULT_PAGE_DATA);

  // Core Property-level commercial fields (explicit, never regex-guessed or hardcoded!)
  const [slug, setSlug] = useState<string>("");
  const [slugTouched, setSlugTouched] = useState<boolean>(isEditMode);
  const [slugError, setSlugError] = useState<string>("");
  const [franchiseModel, setFranchiseModel] = useState<string>("");
  const [payoutFrequency, setPayoutFrequency] = useState<"MONTHLY" | "QUARTERLY" | "ANNUALLY">("MONTHLY");
  const [startingInvestmentInr, setStartingInvestmentInr] = useState<string>("");
  const [annualRoiPercent, setAnnualRoiPercent] = useState<string>("");
  const [roiMonths, setRoiMonths] = useState<string>("");
  const [agreementYears, setAgreementYears] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [country, setCountry] = useState<string>("India");
  const [brochureUrl, setBrochureUrl] = useState<string>("");

  // Section Accordion States
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    "sec-card": true,
    "sec-hero": true,
    "sec-stats": true,
    "sec-operating-models": true,
    "sec-investment-module": true,
    "sec-about-ps": true,
    "sec-contact": true,
    "sec-gallery": true,
    "sec-faqs": true,
    "sec-governance": false,
  });

  // Unsaved changes guard
  const { isFormDirty, setIsFormDirty } = useAdminDirtyForm();
  const initialSnapshotRef = useRef<string | null>(null);
  const isSavingSuccessRef = useRef<boolean>(false);
  const [showDiscardModal, setShowDiscardModal] = useState<boolean>(false);
  const [pendingNavPath, setPendingNavPath] = useState<string | null>(null);

  const draftKey = isEditMode ? `draft-franchise-v2-${id}` : "draft-franchise-v2-new";

  const sectionVisibility = {
    ...DEFAULT_FRANCHISE_SECTION_VISIBILITY,
    ...(pageData.sectionVisibility || {}),
  };

  const toggleExpanded = (key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleVisibility = (key: string, visible: boolean) => {
    setPageData((prev) => ({
      ...prev,
      sectionVisibility: {
        ...DEFAULT_FRANCHISE_SECTION_VISIBILITY,
        ...(prev.sectionVisibility || {}),
        [key]: visible,
      },
    }));
  };

  const scrollToSection = (sectionId: string) => {
    setExpandedSections((prev) => ({ ...prev, [sectionId]: true }));
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
  };

  /* --------------------------- Load Existing Data -------------------------- */
  const fetchExisting = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [propRes, pageRes] = await Promise.all([
        api.get<ApiResponse<Property>>(`/properties/${id}`),
        api.get<ApiResponse<FranchisePageData | null>>(`/franchise/${id}/page`).catch(() => ({
          data: { success: false, data: null },
        })),
      ]);

      const fetchedProp = propRes.data.success ? propRes.data.data : null;
      const fetchedPage = pageRes.data.success ? pageRes.data.data : null;

      if (fetchedProp) {
        setProperty(fetchedProp);
        setSlug(fetchedProp.slug || "");
        setSlugTouched(true);
        setFranchiseModel(fetchedProp.franchiseModel || "");
        const freq = fetchedProp.yieldPayoutFrequency;
        setPayoutFrequency(
          freq === "QUARTERLY" || freq === "ANNUALLY" ? freq : "MONTHLY",
        );
        const ticket = Number(fetchedProp.minTicketSize ?? fetchedProp.price ?? 0);
        setStartingInvestmentInr(ticket > 0 ? String(ticket) : "");
        const roi = Number(fetchedProp.expectedAnnualRoi ?? fetchedProp.rentalYieldPercent ?? 0);
        setAnnualRoiPercent(roi > 0 ? String(roi) : "");
        setRoiMonths(
          fetchedProp.paybackPeriodYears
            ? String(Math.round(fetchedProp.paybackPeriodYears * 12))
            : "",
        );
        setAgreementYears(
          fetchedProp.lockInPeriodYears ? String(fetchedProp.lockInPeriodYears) : "5",
        );
        setCity(fetchedProp.location?.city || "Chennai");
        setCountry(fetchedProp.location?.country || "India");
        setBrochureUrl(fetchedProp.brochureUrl || "");

        const normalized = normalizeFranchisePageData(fetchedPage);

        // Fallback population from Property if FranchisePage fields are empty on legacy rows
        if (!normalized.mainHeadline) normalized.mainHeadline = fetchedProp.name || "";
        if (!normalized.pageTitle) normalized.pageTitle = fetchedProp.name || "";
        if (!normalized.subheading && fetchedProp.tagline) {
          normalized.subheading = fetchedProp.tagline;
        }
        if (!normalized.verticalLabel && fetchedProp.customType) {
          normalized.verticalLabel = fetchedProp.customType;
        }
        if (normalized.galleryImages.length === 0 && fetchedProp.media?.length) {
          normalized.galleryImages = fetchedProp.media.map((m, idx) => ({
            id: m.id || `gal-${idx}`,
            url: m.url,
            caption: m.altText || m.caption || "",
            orderIndex: m.orderIndex ?? idx,
            isHero: Boolean(m.isFeatured || idx === 0),
            inSlideshow: idx < 3,
          }));
          normalized.heroImage =
            fetchedProp.media.find((m) => m.isFeatured)?.url ||
            fetchedProp.media[0]?.url ||
            "";
        }
        if (
          normalized.ecosystemCards.length > 0 &&
          fetchedPage?.sectionVisibility?.["sec-governance"] === undefined &&
          fetchedPage?.sectionVisibility?.["sec-ecosystem"] === true
        ) {
          normalized.sectionVisibility = {
            ...DEFAULT_FRANCHISE_SECTION_VISIBILITY,
            ...(normalized.sectionVisibility || {}),
            "sec-governance": false,
          };
        }

        setPageData(normalized);
      }
    } catch {
      toast.error("Failed to load franchise data");
      navigate("/admin/franchises");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    if (isEditMode) {
      void fetchExisting();
    }
  }, [isEditMode, fetchExisting]);

  /* -------------------------- Dirty Form Tracking -------------------------- */
  const currentSnapshot = JSON.stringify({
    pageData,
    franchiseModel,
    payoutFrequency,
    startingInvestmentInr,
    annualRoiPercent,
    roiMonths,
    agreementYears,
    city,
    country,
    brochureUrl,
  });

  useEffect(() => {
    if (loading) return;
    if (initialSnapshotRef.current === null) {
      initialSnapshotRef.current = currentSnapshot;
      setIsFormDirty(false);
      return;
    }
    setIsFormDirty(currentSnapshot !== initialSnapshotRef.current);
  }, [loading, currentSnapshot, setIsFormDirty]);

  useEffect(() => {
    return () => setIsFormDirty(false);
  }, [setIsFormDirty]);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isFormDirty && !isSavingSuccessRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isFormDirty]);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isFormDirty &&
      !isSavingSuccessRef.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (blocker.state === "blocked") {
      setShowDiscardModal(true);
    }
  }, [blocker.state]);

  const handleBackNavigation = (targetPath: string) => {
    if (isFormDirty && !isSavingSuccessRef.current) {
      setPendingNavPath(targetPath);
      setShowDiscardModal(true);
    } else {
      navigate(targetPath);
    }
  };

  const handleStay = () => {
    if (blocker.state === "blocked") blocker.reset();
    setShowDiscardModal(false);
    setPendingNavPath(null);
  };

  const handleConfirmDiscard = () => {
    setShowDiscardModal(false);
    setIsFormDirty(false);
    initialSnapshotRef.current = null;
    if (blocker.state === "blocked") {
      blocker.proceed();
    } else {
      const target =
        pendingNavPath || (isEditMode ? `/admin/franchises/${id}` : "/admin/franchises");
      setPendingNavPath(null);
      navigate(target);
    }
  };

  const handleDraftRestore = (saved: Record<string, unknown>) => {
    if (saved.pageData && typeof saved.pageData === "object") {
      setPageData(normalizeFranchisePageData(saved.pageData as Partial<FranchisePageData>));
    }
    if (typeof saved.franchiseModel === "string") setFranchiseModel(saved.franchiseModel);
    if (
      saved.payoutFrequency === "MONTHLY" ||
      saved.payoutFrequency === "QUARTERLY" ||
      saved.payoutFrequency === "ANNUALLY"
    ) {
      setPayoutFrequency(saved.payoutFrequency);
    }
    if (typeof saved.startingInvestmentInr === "string") {
      setStartingInvestmentInr(saved.startingInvestmentInr);
    }
    if (typeof saved.annualRoiPercent === "string") setAnnualRoiPercent(saved.annualRoiPercent);
    if (typeof saved.roiMonths === "string") setRoiMonths(saved.roiMonths);
    if (typeof saved.agreementYears === "string") setAgreementYears(saved.agreementYears);
    if (typeof saved.city === "string") setCity(saved.city);
    if (typeof saved.country === "string") setCountry(saved.country);
    if (typeof saved.brochureUrl === "string") setBrochureUrl(saved.brochureUrl);
  };

  /* --------------------------- Upload Handlers ----------------------------- */
  const uploadSingleImage = async (file: File, folder: string): Promise<string | null> => {
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error(`"${file.name}" exceeds the 10MB image limit.`);
      return null;
    }
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);
    const res = await api.post<ApiResponse<{ url: string }>>("/media/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.success && res.data.data?.url ? res.data.data.url : null;
  };

  const handleLogoUpload = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    setUploadingLogo(true);
    const toastId = toast.loading("Uploading brand logo...");
    try {
      const url = await uploadSingleImage(files[0], "vilaasa/franchises/logos");
      if (url) {
        setPageData((prev) => ({ ...prev, brandGroupLogo: url }));
        toast.success("Brand logo uploaded!", { id: toastId });
      } else {
        toast.dismiss(toastId);
      }
    } catch {
      toast.error("Logo upload failed.", { id: toastId });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleGalleryUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const fileArr = Array.from(files);
    const oversized = fileArr.filter((f) => f.size > MAX_IMAGE_BYTES);
    if (oversized.length > 0) {
      toast.error(
        `Image(s) exceed 10MB limit: ${oversized.map((f) => f.name).join(", ")}`,
      );
      return;
    }

    setUploadingGallery(true);
    const toastId = toast.loading(`Uploading ${fileArr.length} image(s)...`);
    try {
      const uploaded: GalleryItem[] = [];
      for (let i = 0; i < fileArr.length; i++) {
        const file = fileArr[i];
        const url = await uploadSingleImage(file, "vilaasa/franchises/gallery");
        if (url) {
          const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
          uploaded.push({
            id: `gal-${Date.now()}-${i}`,
            url,
            caption: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
            orderIndex: pageData.galleryImages.length + i,
            isHero: pageData.galleryImages.length === 0 && i === 0,
            inSlideshow: pageData.galleryImages.filter((g) => g.inSlideshow).length + i < 3,
          });
        }
      }
      if (uploaded.length > 0) {
        setPageData((prev) => ({
          ...prev,
          heroImage: prev.heroImage || uploaded[0].url,
          galleryImages: [...prev.galleryImages, ...uploaded],
        }));
        toast.success(`${uploaded.length} image(s) uploaded!`, { id: toastId });
      } else {
        toast.dismiss(toastId);
      }
    } catch {
      toast.error("Gallery upload failed. Check that the backend server is running.", {
        id: toastId,
      });
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = pasteImageUrl.trim();
    if (!trimmed) return;
    const item: GalleryItem = {
      id: `gal-${Date.now()}`,
      url: trimmed,
      caption: "",
      orderIndex: pageData.galleryImages.length,
      isHero: pageData.galleryImages.length === 0,
      inSlideshow: pageData.galleryImages.filter((g) => g.inSlideshow).length < 3,
    };
    setPageData((prev) => ({
      ...prev,
      heroImage: prev.heroImage || trimmed,
      galleryImages: [...prev.galleryImages, item],
    }));
    setPasteImageUrl("");
  };

  const moveGalleryItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= pageData.galleryImages.length) return;
    setPageData((prev) => {
      const next = [...prev.galleryImages];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return {
        ...prev,
        galleryImages: next.map((g, i) => ({ ...g, orderIndex: i })),
      };
    });
  };

  /* ----------------------------- Save Handler ------------------------------ */
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const resolvedName =
      pageData.mainHeadline.trim() || pageData.pageTitle.trim();
    if (!resolvedName || resolvedName.length < 2) {
      toast.error("Please enter a Franchise Title (minimum 2 characters).");
      scrollToSection("sec-card");
      return;
    }

    const resolvedSlug = toSlug(slug.trim() || resolvedName);
    if (!resolvedSlug || resolvedSlug.length < 2) {
      setSlugError("Please enter a valid URL slug (at least 2 letters or numbers).");
      toast.error("Please enter a valid URL slug.");
      scrollToSection("sec-card");
      return;
    }
    setSlugError("");

    // Validate slug uniqueness before saving
    try {
      const checkRes = await api.get<ApiResponse<Property>>(`/properties/${resolvedSlug}`);
      const existingBySlug = checkRes.data?.data;
      if (existingBySlug && existingBySlug.id !== id) {
        const msg = `The URL slug "${resolvedSlug}" is already in use. Please choose a unique slug.`;
        setSlugError(msg);
        toast.error(msg);
        scrollToSection("sec-card");
        return;
      }
    } catch {
      // 404 = slug is available
    }

    const isComingSoon = Boolean(pageData.isComingSoon);
    const numericInvestment = isComingSoon
      ? 0
      : Number(startingInvestmentInr.replace(/,/g, "")) || 0;
    const numericRoi = isComingSoon ? 0 : Number(annualRoiPercent) || 0;
    const numericRoiMonths = isComingSoon ? 0 : Number(roiMonths) || 0;
    const numericPaybackYears =
      numericRoiMonths > 0 ? Math.round((numericRoiMonths / 12) * 100) / 100 : null;
    const numericAgreementYears = isComingSoon ? null : Number(agreementYears) || null;

    const aboutText =
      pageData.aboutSection?.intro?.trim() ||
      (pageData.aboutSection?.bullets || []).filter(Boolean).join(" ") ||
      pageData.subheading.trim() ||
      `${resolvedName} — Franchise opportunity offered through Vilaasa Estates.`;

    const cleanDescription =
      aboutText.length >= 10
        ? aboutText
        : `${resolvedName} — Franchise opportunity offered through Vilaasa Estates.`;

    const finalPagePayload = prepareFranchisePagePayload({
      ...pageData,
      pageTitle: pageData.pageTitle.trim() || resolvedName,
      mainHeadline: resolvedName,
    });

    const heroImageUrl = finalPagePayload.heroImage;

    const propertyPayload = {
      name: resolvedName,
      slug: resolvedSlug,
      type: "FRANCHISE" as const,
      customType: pageData.verticalLabel?.trim() || "Franchise Opportunity",
      tagline: pageData.subheading.trim() || null,
      description: cleanDescription,
      price: numericInvestment,
      minTicketSize: numericInvestment || null,
      currency: "INR" as const,
      status: "AVAILABLE" as const,
      franchiseModel: franchiseModel.trim() || undefined,
      expectedAnnualRoi: numericRoi || null,
      rentalYieldPercent: numericRoi || null,
      paybackPeriodYears: numericPaybackYears,
      lockInPeriodYears: numericAgreementYears,
      yieldPayoutFrequency: payoutFrequency,
      brochureUrl: brochureUrl.trim() || null,
      sectionVisibility: finalPagePayload.sectionVisibility,
      location: {
        city: city.trim() || "Multiple Locations",
        country: country.trim() || "India",
      },
      media: finalPagePayload.galleryImages.map((img, idx) => ({
        url: img.url,
        altText: img.caption || `${resolvedName} Image ${idx + 1}`,
        orderIndex: idx,
        isFeatured: Boolean(
          heroImageUrl ? img.url === heroImageUrl : img.isHero || idx === 0,
        ),
      })),
    };

    setSaving(true);
    const toastId = toast.loading(
      isEditMode ? "Saving Franchise CMS changes..." : "Creating Franchise...",
    );

    try {
      if (isEditMode && id) {
        await api.put(`/properties/${id}`, propertyPayload);
        await api.put(`/franchise/${id}/page`, finalPagePayload);
        notifyFranchiseUpdated(queryClient, { action: "update", slug: resolvedSlug });
        toast.success("Franchise CMS saved successfully!", { id: toastId });
        localStorage.removeItem(draftKey);
        isSavingSuccessRef.current = true;
        setIsFormDirty(false);
        initialSnapshotRef.current = null;
        navigate(`/admin/franchises/${id}`);
      } else {
        const res = await api.post<ApiResponse<Property>>("/properties", propertyPayload);
        if (res.data.success && res.data.data) {
          const newId = res.data.data.id;
          await api.put(`/franchise/${newId}/page`, finalPagePayload);
          notifyFranchiseUpdated(queryClient, { action: "create", slug: resolvedSlug });
          toast.success("Franchise created successfully!", { id: toastId });
          localStorage.removeItem(draftKey);
          isSavingSuccessRef.current = true;
          setIsFormDirty(false);
          initialSnapshotRef.current = null;
          navigate(`/admin/franchises/${newId}`);
        }
      }
    } catch (err: unknown) {
      isSavingSuccessRef.current = false;
      console.error("Save franchise error:", err);
      const resp = (
        err as { response?: { data?: { message?: string; errors?: string[] } } }
      )?.response?.data;
      const errMsg =
        resp?.errors?.join(", ") ||
        resp?.message ||
        (err instanceof Error ? err.message : "Failed to save franchise");
      toast.error(errMsg, { id: toastId });
    } finally {
      setSaving(false);
    }
  };

  /* --------------------------- Helper Mutators ----------------------------- */
  const cardBullets = pageData.cardBullets || [];
  const attractionHooks = pageData.attractionHooks || [];
  const statBoxes = pageData.statBoxes || [];
  const opModels = pageData.operatingModels || DEFAULT_OPERATING_MODELS;
  const invModule = pageData.investmentModule || DEFAULT_INVESTMENT_MODULE;
  const aboutSec = pageData.aboutSection || DEFAULT_ABOUT_SECTION;
  const psSec = pageData.productsServices || DEFAULT_PRODUCTS_SERVICES;
  const faqs = pageData.faqs || [];
  const slideshowCount = pageData.galleryImages.filter((g) => g.inSlideshow).length;

  const updateStatBoxes = (next: StatBoxItem[]) =>
    setPageData((prev) => ({ ...prev, statBoxes: next.slice(0, 4) }));

  const updateOpModels = (next: typeof opModels) =>
    setPageData((prev) => ({ ...prev, operatingModels: next }));
  const updateOpCard = (
    idx: number,
    patch: Partial<(typeof opModels.cards)[number]>,
  ) =>
    updateOpModels({
      ...opModels,
      cards: opModels.cards.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });

  const updateAbout = (next: typeof aboutSec) =>
    setPageData((prev) => ({ ...prev, aboutSection: next }));

  const updatePs = (next: typeof psSec) =>
    setPageData((prev) => ({ ...prev, productsServices: next }));

  if (loading) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-3 text-muted-foreground">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-xs">Loading Franchise CMS...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-32 min-w-0 w-full">
      <DraftSaveBar
        storageKey={draftKey}
        formState={{
          pageData,
          franchiseModel,
          payoutFrequency,
          startingInvestmentInr,
          annualRoiPercent,
          roiMonths,
          agreementYears,
          city,
          country,
          brochureUrl,
        }}
        onRestore={handleDraftRestore}
      />

      {/* Sticky Top Header */}
      <div className="sticky top-0 z-30 -mx-2 px-2 py-3 bg-background/90 backdrop-blur-md border-b border-border/70 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() =>
              handleBackNavigation(
                isEditMode ? `/admin/franchises/${id}` : "/admin/franchises",
              )
            }
            className="h-9 px-2.5 text-xs shrink-0"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-foreground truncate">
              {isEditMode
                ? `Edit Franchise CMS: ${pageData.mainHeadline || property?.name || ""}`
                : "Create New Franchise Opportunity"}
            </h1>
            <p className="text-[11px] text-muted-foreground">
              Unified Multi-Franchise CMS — toggle any section Public/Hidden per brand or vertical.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isEditMode && property?.slug && (
            <Button asChild type="button" variant="outline" size="sm" className="h-9 text-xs">
              <Link
                to={`/franchise/${property.slug}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                Live Page
              </Link>
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            disabled={saving}
            onClick={() => void handleSubmit()}
            className="h-9 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Save className="h-3.5 w-3.5 mr-1.5" />
            {saving ? "Saving..." : isEditMode ? "Save Changes" : "Publish Franchise"}
          </Button>
        </div>
      </div>

      {/* Quick Section Jump Strip */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-border/60 bg-card/60 p-2.5">
        {CMS_SECTIONS.map((sec) => {
          const isOn = sec.visKey ? sectionVisibility[sec.visKey] !== false : true;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollToSection(sec.id)}
              className={`inline-flex min-h-[36px] lg:min-h-0 items-center gap-1.5 rounded-lg border px-3 py-2 lg:px-2.5 lg:py-1.5 text-[11px] font-medium transition-colors ${
                isOn
                  ? "border-border/80 bg-background/80 text-foreground hover:border-primary/60"
                  : "border-border/40 bg-muted/30 text-muted-foreground line-through"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isOn ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              {sec.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 min-w-0 max-w-full">
        {/* ================================================================ */}
        {/* SECTION 1: BRAND GROUP, VERTICAL & LISTING CARD                  */}
        {/* ================================================================ */}
        <section
          id="sec-card"
          className="rounded-2xl border border-border/70 bg-card/80 p-4 sm:p-6 shadow-sm min-w-0 overflow-hidden"
        >
          <div
            className="flex items-center justify-between border-b border-border/70 pb-3 mb-5 cursor-pointer"
            onClick={() => toggleExpanded("sec-card")}
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-primary flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5" />
                1. Brand Group, Vertical &amp; Listing Card
              </span>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Controls how this franchise groups under a brand and displays on /domestic/franchise (zero OTP).
              </p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
              Core Hub Card
            </span>
          </div>

          {expandedSections["sec-card"] && (
            <div className="space-y-5">
              {/* Row 1: Title & Vertical */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 md:col-span-2">
                  <Label className="text-xs font-semibold">
                    Franchise Title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    value={pageData.mainHeadline}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setPageData((p) => ({
                        ...p,
                        mainHeadline: nextName,
                        pageTitle: p.pageTitle || nextName,
                      }));
                      if (!slugTouched) {
                        setSlug(toSlug(nextName));
                        setSlugError("");
                      }
                    }}
                    placeholder="e.g. Brand Name"
                    className="bg-background/60"
                    required
                  />
                  <Input
                    value={pageData.heroAccent || ""}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, heroAccent: e.target.value }))
                    }
                    placeholder="Optional accent line after title (italic, emerald) e.g. Built for steady returns"
                    className="mt-2 bg-background/60"
                    maxLength={160}
                  />
                  <div className="mt-2 space-y-1">
                    <Label className="text-[11px] font-semibold text-muted-foreground">
                      URL Slug (auto-generated from title, editable)
                    </Label>
                    <Input
                      value={slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                        setSlugError("");
                      }}
                      placeholder="e.g. brand-name"
                      className={`h-8 text-xs font-mono bg-background/60 ${
                        slugError ? "border-destructive" : ""
                      }`}
                    />
                    {slugError && (
                      <p className="text-[11px] text-destructive">{slugError}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Vertical / Category Badge
                  </Label>
                  <Input
                    value={pageData.verticalLabel || ""}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, verticalLabel: e.target.value }))
                    }
                    placeholder="e.g. Hospitality, Retail, Food & Beverage"
                    className="bg-background/60"
                  />
                </div>
              </div>

              {/* Row 2: Brand Group (Multi-Vertical Scalability) */}
              <div className="rounded-xl border border-border/60 bg-background/40 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      Brand Group (Optional — for multi-vertical brands)
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Franchises with the same Brand Group Name display together under one shared Brand Header &amp; Logo on the listing page.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Brand Group Name</Label>
                    <Input
                      value={pageData.brandGroup || ""}
                      onChange={(e) =>
                        setPageData((p) => ({ ...p, brandGroup: e.target.value }))
                      }
                      placeholder="Leave blank if standalone"
                      className="bg-background/70"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Brand Group Logo URL / Upload</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        value={pageData.brandGroupLogo || ""}
                        onChange={(e) =>
                          setPageData((p) => ({ ...p, brandGroupLogo: e.target.value }))
                        }
                        placeholder="https://... or upload PNG/SVG"
                        className="bg-background/70"
                      />
                      <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-muted/50 px-3 text-xs font-medium hover:bg-muted">
                        <Upload className="h-3.5 w-3.5" />
                        {uploadingLogo ? "..." : "Upload"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => void handleLogoUpload(e.target.files)}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Common Brand Group Intro (shown once above vertical cards)
                  </Label>
                  <textarea
                    value={pageData.brandGroupIntro || ""}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, brandGroupIntro: e.target.value }))
                    }
                    rows={2}
                    placeholder="Short 1–2 sentence brand introduction..."
                    className="w-full rounded-md border border-input bg-background/70 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                  />
                </div>
              </div>

              {/* Row 3: Coming Soon & Lock Currency INR Toggles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex items-start gap-3 rounded-xl border border-border/60 bg-background/40 p-3.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(pageData.isComingSoon)}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, isComingSoon: e.target.checked }))
                    }
                    className="mt-0.5 h-4 w-4 accent-primary rounded cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-semibold text-foreground block">
                      Mark Vertical as "Coming Soon"
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Use for upcoming verticals (e.g. Hotels &amp; Resorts) so they appear cleanly separated without opening an empty detail page.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 rounded-xl border border-border/60 bg-background/40 p-3.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pageData.lockCurrencyInr !== false}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, lockCurrencyInr: e.target.checked }))
                    }
                    className="mt-0.5 h-4 w-4 accent-primary rounded cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-semibold text-foreground block">
                      Lock Currency to INR (₹)
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Keeps Indian franchise amounts in clean INR (₹75 L / ₹1 Cr) and prevents automatic conversion to AED.
                    </span>
                  </div>
                </label>
              </div>

              {/* Row 4: Core Commercial Fields (No Hardcoding!) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Primary Model</Label>
                  <Input
                    value={franchiseModel}
                    onChange={(e) => setFranchiseModel(e.target.value)}
                    placeholder="e.g. Model code (2–10 uppercase letters)"
                    className="bg-background/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Payout Frequency</Label>
                  <select aria-label="Payout frequency"
                    value={payoutFrequency}
                    onChange={(e) =>
                      setPayoutFrequency(
                        e.target.value as "MONTHLY" | "QUARTERLY" | "ANNUALLY",
                      )
                    }
                    className="flex h-9 w-full rounded-md border border-input bg-background/60 px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                  >
                    <option value="MONTHLY">Monthly Payouts</option>
                    <option value="QUARTERLY">Quarterly Payouts</option>
                    <option value="ANNUALLY">Annual Payouts</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Starting Investment (₹ INR Numeric)
                  </Label>
                  <Input
                    type="number"
                    value={startingInvestmentInr}
                    onChange={(e) => setStartingInvestmentInr(e.target.value)}
                    placeholder="7500000 (= ₹75 Lakhs)"
                    className="bg-background/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Annual Return (%)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={annualRoiPercent}
                    onChange={(e) => setAnnualRoiPercent(e.target.value)}
                    placeholder="24"
                    className="bg-background/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">ROI Period (Months)</Label>
                  <Input
                    type="number"
                    value={roiMonths}
                    onChange={(e) => setRoiMonths(e.target.value)}
                    placeholder="25"
                    className="bg-background/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Agreement Tenure (Years)</Label>
                  <Input
                    type="number"
                    value={agreementYears}
                    onChange={(e) => setAgreementYears(e.target.value)}
                    placeholder="5"
                    className="bg-background/60"
                  />
                </div>
              </div>

              {/* Row 5: Listing Card Display Copy */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Card Locations Text
                  </Label>
                  <Input
                    value={pageData.cardLocations || ""}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, cardLocations: e.target.value }))
                    }
                    placeholder="e.g. Tamil Nadu, Telangana, with options for rest of India"
                    className="bg-background/60"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Primary City</Label>
                    <Input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Chennai"
                      className="bg-background/60"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Country</Label>
                    <Input
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="India"
                      className="bg-background/60"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Card Investment Display</Label>
                  <Input
                    value={pageData.cardInvestmentLabel || ""}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, cardInvestmentLabel: e.target.value }))
                    }
                    placeholder="e.g. ₹75.00 L+ or ₹75 L – ₹3 Cr"
                    className="bg-background/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Card ROI Line (Above CTA)</Label>
                  <Input
                    value={pageData.cardRoiLabel || ""}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, cardRoiLabel: e.target.value }))
                    }
                    placeholder="e.g. ROI: 25 Months"
                    className="bg-background/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">SEO Browser Title</Label>
                  <Input
                    value={pageData.pageTitle}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, pageTitle: e.target.value }))
                    }
                    placeholder="e.g. Brand Name Franchise"
                    className="bg-background/60"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">
                  Card Returns Summary Statement
                </Label>
                <Input
                  value={pageData.cardReturnSummary || ""}
                  onChange={(e) =>
                    setPageData((p) => ({ ...p, cardReturnSummary: e.target.value }))
                  }
                  placeholder="e.g. 24% minimum payout protection annually or 20% on Gross Operating Revenue — whichever is higher"
                  className="bg-background/60"
                />
              </div>

              {/* Card Feature Bullets */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">
                    Card Highlight Bullets (3–4 short points)
                  </Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 text-xs"
                    onClick={() =>
                      setPageData((p) => ({
                        ...p,
                        cardBullets: [...(p.cardBullets || []), ""],
                      }))
                    }
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add Bullet
                  </Button>
                </div>
                <div className="space-y-2">
                  {cardBullets.map((bullet, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        value={bullet}
                        onChange={(e) => {
                          const next = [...cardBullets];
                          next[idx] = e.target.value;
                          setPageData((p) => ({ ...p, cardBullets: next }));
                        }}
                        placeholder="e.g. Monthly Payouts / End-to-End Management of the Unit"
                        className="h-8 text-xs bg-background/60"
                      />
                      <button aria-label="Remove card badge"
                        type="button"
                        onClick={() =>
                          setPageData((p) => ({
                            ...p,
                            cardBullets: cardBullets.filter((_, i) => i !== idx),
                          }))
                        }
                        className="p-1.5 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  {cardBullets.length === 0 && (
                    <p className="text-[11px] text-muted-foreground">
                      Optional — if empty, defaults to Model, Payout Frequency, and End-to-End Unit Management.
                    </p>
                  )}
                </div>
              </div>

              {/* Optional Brochure Upload */}
              <div className="pt-2 border-t border-border/50">
                <BrochureUploader
                  value={brochureUrl}
                  onChange={setBrochureUrl}
                />
              </div>
            </div>
          )}
        </section>

        {/* ================================================================ */}
        {/* SECTION 2: HERO SUBHEADLINE & ATTRACTION HOOKS                   */}
        {/* ================================================================ */}
        <section
          id="sec-hero"
          className="rounded-2xl border border-border/70 bg-card/80 p-5 sm:p-6 shadow-sm"
        >
          <FormSectionHeader
            id="sec-hero"
            title="2. Detail Hero & Top Attraction Hooks"
            icon={<Sparkles className="h-3.5 w-3.5" />}
            subtitle="Auto-fading top slideshow (from Gallery), crisp intro line, and 3–4 attraction hook pills."
            isExpanded={expandedSections["sec-hero"]}
            isVisible={sectionVisibility["sec-hero"] !== false}
            onToggleExpanded={() => toggleExpanded("sec-hero")}
            onToggleVisibility={(v) => toggleVisibility("sec-hero", v)}
          />

          {expandedSections["sec-hero"] && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">
                  Detail Hero Subheadline (1–2 concise lines)
                </Label>
                <textarea
                  value={pageData.subheading}
                  onChange={(e) =>
                    setPageData((p) => ({ ...p, subheading: e.target.value }))
                  }
                  rows={2}
                  placeholder="e.g. Franchise Owned, Company Operated — invest and relax while our specialists manage your centre end-to-end."
                  className="w-full rounded-md border border-input bg-background/60 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                />
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label className="text-xs font-semibold">
                    Attraction Hook Tiles (shown prominently under slideshow &amp; on Hub card)
                  </Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 text-xs"
                    onClick={() =>
                      setPageData((p) => ({
                        ...p,
                        attractionHooks: [
                          ...(p.attractionHooks || []),
                          { id: `hook-${Date.now()}`, title: "", highlight: "" },
                        ],
                      }))
                    }
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add Hook
                  </Button>
                </div>

                {/* Quick preset chips */}
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_HOOK_PRESETS.map((preset) => (
                    <button
                      key={preset.title}
                      type="button"
                      onClick={() =>
                        setPageData((p) => ({
                          ...p,
                          attractionHooks: [
                            ...(p.attractionHooks || []),
                            {
                              id: `hook-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                              title: preset.title,
                              highlight: preset.highlight,
                            },
                          ],
                        }))
                      }
                      className="min-h-[34px] rounded-full border border-primary/30 bg-primary/5 px-3 py-1.5 text-[11px] text-primary hover:bg-primary/15 transition-colors"
                    >
                      + {preset.title}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {attractionHooks.map((hook: AttractionHook, idx: number) => (
                    <div
                      key={hook.id || idx}
                      className="flex items-start gap-2 rounded-xl border border-border/60 bg-background/50 p-3"
                    >
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <Input
                          value={hook.highlight || ""}
                          onChange={(e) => {
                            const next = attractionHooks.map((h, i) =>
                              i === idx ? { ...h, highlight: e.target.value } : h,
                            );
                            setPageData((p) => ({ ...p, attractionHooks: next }));
                          }}
                          placeholder="Badge (e.g. 24% p.a.)"
                          className="h-8 text-xs font-semibold"
                        />
                        <Input
                          value={hook.title}
                          onChange={(e) => {
                            const next = attractionHooks.map((h, i) =>
                              i === idx ? { ...h, title: e.target.value } : h,
                            );
                            setPageData((p) => ({ ...p, attractionHooks: next }));
                          }}
                          placeholder="Hook Title (e.g. Minimum Payout Protection)"
                          className="h-8 text-xs"
                        />
                      </div>
                      <button aria-label="Remove attraction"
                        type="button"
                        onClick={() =>
                          setPageData((p) => ({
                            ...p,
                            attractionHooks: attractionHooks.filter((_, i) => i !== idx),
                          }))
                        }
                        className="p-1.5 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ================================================================ */}
        {/* SECTION 2B: STAT BOXES (OPTIONAL, MAX 4)                         */}
        {/* ================================================================ */}
        <section
          id="sec-stats"
          className="rounded-2xl border border-border/70 bg-card/80 p-5 sm:p-6 shadow-sm"
        >
          <FormSectionHeader
            id="sec-stats"
            title="2B. Stat Boxes (After Gallery, Before Models)"
            icon={<BarChart3 className="h-3.5 w-3.5" />}
            subtitle="Up to 4 headline figure boxes (e.g. 24%, 25 months, ₹75 L – 3 Cr). Empty = hidden."
            isExpanded={expandedSections["sec-stats"]}
            isVisible={sectionVisibility["sec-stats"] !== false}
            onToggleExpanded={() => toggleExpanded("sec-stats")}
            onToggleVisibility={(v) => toggleVisibility("sec-stats", v)}
          />

          {expandedSections["sec-stats"] && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  {statBoxes.length} / 4 stat box(es) configured
                </p>
                <Button
                  type="button"
                  size="sm"
                  className="h-8 text-xs"
                  disabled={statBoxes.length >= 4}
                  onClick={() =>
                    updateStatBoxes([
                      ...statBoxes,
                      {
                        id: `stat-${Date.now()}`,
                        value: "",
                        label: "",
                        note: "",
                        highlight: false,
                      },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add Stat Box
                </Button>
              </div>

              {statBoxes.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {statBoxes.map((stat, idx) => (
                    <div
                      key={stat.id || idx}
                      className={`rounded-xl border p-4 space-y-3 ${
                        stat.highlight
                          ? "border-[#DFAC2A]/60 bg-[#DFAC2A]/[0.05]"
                          : "border-border/70 bg-background/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                          Stat #{idx + 1}
                        </span>
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-1.5 text-[11px] font-medium cursor-pointer">
                            <input
                              type="checkbox"
                              checked={stat.highlight === true}
                              onChange={(e) => {
                                const next = statBoxes.map((s, i) =>
                                  i === idx ? { ...s, highlight: e.target.checked } : s,
                                );
                                updateStatBoxes(next);
                              }}
                            />
                            Highlight
                          </label>
                          <button aria-label="Remove statistic"
                            type="button"
                            onClick={() =>
                              updateStatBoxes(statBoxes.filter((_, i) => i !== idx))
                            }
                            className="p-1 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <Input
                          value={stat.value}
                          onChange={(e) => {
                            const next = statBoxes.map((s, i) =>
                              i === idx ? { ...s, value: e.target.value } : s,
                            );
                            updateStatBoxes(next);
                          }}
                          placeholder="Value (e.g. 24%)"
                          maxLength={80}
                          className="h-8 text-xs font-semibold"
                        />
                        <Input
                          value={stat.label}
                          onChange={(e) => {
                            const next = statBoxes.map((s, i) =>
                              i === idx ? { ...s, label: e.target.value } : s,
                            );
                            updateStatBoxes(next);
                          }}
                          placeholder="Label (e.g. Minimum payout protection a year)"
                          maxLength={160}
                          className="h-8 text-xs"
                        />
                      </div>

                      <Input
                        value={stat.note || ""}
                        onChange={(e) => {
                          const next = statBoxes.map((s, i) =>
                            i === idx ? { ...s, note: e.target.value } : s,
                          );
                          updateStatBoxes(next);
                        }}
                        placeholder="Optional note (e.g. or 20% of gross operating revenue, whichever is higher)"
                        maxLength={255}
                        className="h-8 text-xs"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* ================================================================ */}
        {/* SECTION 3: OPERATING MODELS (FACTUAL ONLY)                       */}
        {/* ================================================================ */}
        <section
          id="sec-operating-models"
          className="rounded-2xl border border-border/70 bg-card/80 p-5 sm:p-6 shadow-sm"
        >
          <FormSectionHeader
            id="sec-operating-models"
            title="3. Operating Models"
            icon={<Layers className="h-3.5 w-3.5" />}
            subtitle="Side-by-side factual model cards (0, 1, or 2+ cards) — strictly factual overview."
            isExpanded={expandedSections["sec-operating-models"]}
            isVisible={sectionVisibility["sec-operating-models"] !== false}
            onToggleExpanded={() => toggleExpanded("sec-operating-models")}
            onToggleVisibility={(v) => toggleVisibility("sec-operating-models", v)}
          />

          {expandedSections["sec-operating-models"] && (
            <div className="space-y-5">
              <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3.5 py-2.5 text-xs text-amber-200/90">
                <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Keep Operating Model cards strictly factual. Do not include Pros &amp; Cons tables or internal strategy recommendations.
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Section Heading</Label>
                  <Input
                    value={opModels.heading || ""}
                    onChange={(e) =>
                      updateOpModels({ ...opModels, heading: e.target.value })
                    }
                    placeholder="e.g. Operating Model"
                    className="bg-background/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Subheading</Label>
                  <Input
                    value={opModels.subheading || ""}
                    onChange={(e) =>
                      updateOpModels({ ...opModels, subheading: e.target.value })
                    }
                    placeholder="e.g. Start as a protected owner and transition into full entrepreneurship."
                    className="bg-background/60"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  {opModels.cards.length} model card(s) configured
                </span>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs border-primary/40 text-primary hover:bg-primary/10"
                    onClick={() =>
                      updateOpModels({
                        ...opModels,
                        cards: MODEL_STARTER_CARDS.map((c) => ({
                          ...c,
                          id: `${c.id}-${Date.now()}`,
                          points: [...c.points],
                        })),
                      })
                    }
                  >
                    <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                    Load Model Cards Starter
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() =>
                      updateOpModels({
                        ...opModels,
                        cards: [
                          ...opModels.cards,
                          {
                            id: `model-${Date.now()}`,
                            badge: "",
                            title: "",
                            subtitle: "",
                            points: [""],
                          },
                        ],
                      })
                    }
                  >
                    <Plus className="h-3.5 w-3.5 mr-1" />
                    Add Model Card
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {opModels.cards.map((card, cardIdx) => (
                  <div
                    key={card.id || cardIdx}
                    className="rounded-xl border border-border/70 bg-background/50 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                        Model Card #{cardIdx + 1}
                      </span>
                      <button aria-label="Remove operating model"
                        type="button"
                        onClick={() =>
                          updateOpModels({
                            ...opModels,
                            cards: opModels.cards.filter((_, i) => i !== cardIdx),
                          })
                        }
                        className="p-1 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <Input
                        value={card.badge || ""}
                        onChange={(e) => {
                          const next = opModels.cards.map((c, i) =>
                            i === cardIdx ? { ...c, badge: e.target.value } : c,
                          );
                          updateOpModels({ ...opModels, cards: next });
                        }}
                        placeholder="Badge (e.g. Years 1–5)"
                        className="h-8 text-xs"
                      />
                      <Input
                        value={card.title}
                        onChange={(e) => {
                          const next = opModels.cards.map((c, i) =>
                            i === cardIdx ? { ...c, title: e.target.value } : c,
                          );
                          updateOpModels({ ...opModels, cards: next });
                        }}
                        placeholder="Title (e.g. Managed Model)"
                        className="h-8 text-xs font-semibold"
                      />
                    </div>
                    <Input
                      value={card.subtitle || ""}
                      onChange={(e) => {
                        const next = opModels.cards.map((c, i) =>
                          i === cardIdx ? { ...c, subtitle: e.target.value } : c,
                        );
                        updateOpModels({ ...opModels, cards: next });
                      }}
                      placeholder="Subtitle (e.g. Franchise Owned, Company Operated)"
                      className="h-8 text-xs"
                    />

                    <textarea
                      value={card.body || ""}
                      onChange={(e) => updateOpCard(cardIdx, { body: e.target.value })}
                      placeholder="Short body text (optional)"
                      rows={2}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <Input
                        value={card.tag || ""}
                        onChange={(e) => updateOpCard(cardIdx, { tag: e.target.value })}
                        placeholder="Tag pill (e.g. Available now)"
                        className="h-8 text-xs"
                      />
                      <select aria-label="Tag style"
                        value={card.tagTone === "gold" ? "gold" : "emerald"}
                        onChange={(e) =>
                          updateOpCard(cardIdx, {
                            tagTone: e.target.value === "gold" ? "gold" : "emerald",
                          })
                        }
                        className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                      >
                        <option value="emerald">Tag style: Emerald (solid)</option>
                        <option value="gold">Tag style: Gold (outline)</option>
                      </select>
                    </div>

                    <Input
                      value={card.linkAnchor || ""}
                      onChange={(e) =>
                        updateOpCard(cardIdx, { linkAnchor: e.target.value })
                      }
                      placeholder="Link anchor id (optional, e.g. investment-structure)"
                      className="h-8 text-xs"
                    />

                    <label className="flex items-center gap-2 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={card.detailsOnRequest === true}
                        onChange={(e) =>
                          updateOpCard(cardIdx, { detailsOnRequest: e.target.checked })
                        }
                      />
                      Details on request (hides bullet points, shows a lead button)
                    </label>

                    {card.detailsOnRequest && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <Input
                          value={card.ctaLabel || ""}
                          onChange={(e) =>
                            updateOpCard(cardIdx, { ctaLabel: e.target.value })
                          }
                          placeholder="Button label (default: Request details)"
                          className="h-8 text-xs"
                        />
                        <Input
                          value={card.ctaInterest || ""}
                          onChange={(e) =>
                            updateOpCard(cardIdx, {
                              ctaInterest: e.target.value
                                .toUpperCase()
                                .replace(/[^A-Z]/g, "")
                                .slice(0, 10),
                            })
                          }
                          placeholder="Model code (2–10 uppercase letters)"
                          className="h-8 text-xs"
                        />
                      </div>
                    )}

                    {!card.detailsOnRequest && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-muted-foreground">
                          Key Bullet Points
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const next = opModels.cards.map((c, i) =>
                              i === cardIdx ? { ...c, points: [...c.points, ""] } : c,
                            );
                            updateOpModels({ ...opModels, cards: next });
                          }}
                          className="min-h-[34px] px-2 py-1 text-[11px] font-semibold text-primary hover:underline"
                        >
                          + Add Bullet
                        </button>
                      </div>
                      {card.points.map((pt, ptIdx) => (
                        <div key={ptIdx} className="flex items-center gap-1.5">
                          <Input
                            value={pt}
                            onChange={(e) => {
                              const next = opModels.cards.map((c, i) => {
                                if (i !== cardIdx) return c;
                                const pts = [...c.points];
                                pts[ptIdx] = e.target.value;
                                return { ...c, points: pts };
                              });
                              updateOpModels({ ...opModels, cards: next });
                            }}
                            placeholder="Concise factual bullet..."
                            className="h-8 text-xs"
                          />
                          <button aria-label="Remove model feature"
                            type="button"
                            onClick={() => {
                              const next = opModels.cards.map((c, i) =>
                                i === cardIdx
                                  ? { ...c, points: c.points.filter((_, j) => j !== ptIdx) }
                                  : c,
                              );
                              updateOpModels({ ...opModels, cards: next });
                            }}
                            className="p-1 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ================================================================ */}
        {/* SECTION 4: INVESTMENT STRUCTURE TABLE                            */}
        {/* ================================================================ */}
        <section
          id="sec-investment-module"
          className="rounded-2xl border border-border/70 bg-card/80 p-5 sm:p-6 shadow-sm"
        >
          <FormSectionHeader
            id="sec-investment-module"
            title="4. Investment Structure Table (Investment Module)"
            icon={<TableIcon className="h-3.5 w-3.5" />}
            subtitle="Full visible table with custom columns/rows, footnote, commercial terms strip, and optional estimator."
            isExpanded={expandedSections["sec-investment-module"]}
            isVisible={sectionVisibility["sec-investment-module"] !== false}
            onToggleExpanded={() => toggleExpanded("sec-investment-module")}
            onToggleVisibility={(v) => toggleVisibility("sec-investment-module", v)}
          />

          {expandedSections["sec-investment-module"] && (
            <FranchiseTableBuilder
              value={invModule}
              onChange={(next) =>
                setPageData((prev) => ({ ...prev, investmentModule: next }))
              }
            />
          )}
        </section>

        {/* ================================================================ */}
        {/* SECTION 5: ABOUT & PRODUCTS / SERVICES                           */}
        {/* ================================================================ */}
        <section
          id="sec-about-ps"
          className="rounded-2xl border border-border/70 bg-card/80 p-5 sm:p-6 shadow-sm"
        >
          <FormSectionHeader
            id="sec-about-ps"
            title="5. About & Products / Services (Left Column)"
            icon={<BookOpen className="h-3.5 w-3.5" />}
            subtitle="Concise scannable bullets & categorized services/products (no heavy paragraphs)."
            isExpanded={expandedSections["sec-about-ps"]}
            isVisible={sectionVisibility["sec-about-ps"] !== false}
            onToggleExpanded={() => toggleExpanded("sec-about-ps")}
            onToggleVisibility={(v) => toggleVisibility("sec-about-ps", v)}
          />

          {expandedSections["sec-about-ps"] && (
            <div className="space-y-6">
              {/* About Block */}
              <div className="rounded-xl border border-border/60 bg-background/40 p-4 space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  About Brand
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">About Heading</Label>
                    <Input
                      value={aboutSec.heading}
                      onChange={(e) =>
                        updateAbout({ ...aboutSec, heading: e.target.value })
                      }
                      placeholder="e.g. About the Brand"
                      className="bg-background/70"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">
                      Legal Entity Name (Optional)
                    </Label>
                    <Input
                      value={aboutSec.legalEntity || ""}
                      onChange={(e) =>
                        updateAbout({ ...aboutSec, legalEntity: e.target.value })
                      }
                      placeholder="e.g. Registered Legal Entity Name"
                      className="bg-background/70"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Short Brand Summary (1–2 lines)
                  </Label>
                  <textarea
                    value={aboutSec.intro || ""}
                    onChange={(e) =>
                      updateAbout({ ...aboutSec, intro: e.target.value })
                    }
                    rows={2}
                    placeholder="Concise overview of heritage, mission, and credibility..."
                    className="w-full rounded-md border border-input bg-background/70 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Mission Quote (Optional — italic emerald pull quote)
                  </Label>
                  <textarea
                    value={aboutSec.missionQuote || ""}
                    onChange={(e) =>
                      updateAbout({ ...aboutSec, missionQuote: e.target.value })
                    }
                    rows={2}
                    maxLength={1000}
                    placeholder="Optional pull quote displayed inside About..."
                    className="w-full rounded-md border border-input bg-background/70 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold">About Bullet Points</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-9 text-xs"
                      onClick={() =>
                        updateAbout({
                          ...aboutSec,
                          bullets: [...aboutSec.bullets, ""],
                        })
                      }
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add Bullet
                    </Button>
                  </div>
                  {aboutSec.bullets.map((b, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        value={b}
                        onChange={(e) => {
                          const next = [...aboutSec.bullets];
                          next[idx] = e.target.value;
                          updateAbout({ ...aboutSec, bullets: next });
                        }}
                        placeholder="e.g. Established in the United Kingdom in 1992..."
                        className="h-8 text-xs bg-background/70"
                      />
                      <button aria-label="Remove bullet"
                        type="button"
                        onClick={() =>
                          updateAbout({
                            ...aboutSec,
                            bullets: aboutSec.bullets.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1.5 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Products & Services Block */}
              <div className="rounded-xl border border-border/60 bg-background/40 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-primary">
                      Products &amp; Services
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Group offerings cleanly by category. Enter comma-separated items per group.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    className="h-9 text-xs"
                    onClick={() =>
                      updatePs({
                        ...psSec,
                        groups: [
                          ...psSec.groups,
                          { id: `ps-${Date.now()}`, title: "", items: [] },
                        ],
                      })
                    }
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add Category Group
                  </Button>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Products &amp; Services Heading</Label>
                  <Input
                    value={psSec.heading}
                    onChange={(e) =>
                      updatePs({ ...psSec, heading: e.target.value })
                    }
                    placeholder="Products & Services"
                    className="bg-background/70 max-w-md"
                  />
                </div>

                <div className="space-y-3">
                  {psSec.groups.map((grp: ProductServiceGroup, idx: number) => (
                    <div
                      key={grp.id || idx}
                      className="rounded-lg border border-border/60 bg-background/70 p-3 space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <Input
                          value={grp.title}
                          onChange={(e) => {
                            const next = psSec.groups.map((g, i) =>
                              i === idx ? { ...g, title: e.target.value } : g,
                            );
                            updatePs({ ...psSec, groups: next });
                          }}
                          placeholder="Category Group Title"
                          className="h-8 text-xs font-semibold"
                        />
                        <button aria-label="Remove group"
                          type="button"
                          onClick={() =>
                            updatePs({
                              ...psSec,
                              groups: psSec.groups.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1.5 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <textarea
                        value={grp.items.join(", ")}
                        onChange={(e) => {
                          const items = e.target.value
                            .split(",")
                            .map((s) => s.trimStart());
                          const next = psSec.groups.map((g, i) =>
                            i === idx ? { ...g, items } : g,
                          );
                          updatePs({ ...psSec, groups: next });
                        }}
                        rows={2}
                        placeholder="Comma-separated items (e.g. Massage, Body Scrubs, Hammam, Steam, Sauna, Jacuzzi)"
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                      />
                    </div>
                  ))}
                </div>

                {/* Products Used Strip (Line + Brands Tag Input) */}
                <div className="rounded-lg border border-[#DFAC2A]/35 bg-background/60 p-3.5 space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gold">
                    Products Used Strip (Optional — hidden when both empty)
                  </p>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Products Overview Line</Label>
                    <textarea
                      value={psSec.productsLine || ""}
                      onChange={(e) =>
                        updatePs({ ...psSec, productsLine: e.target.value })
                      }
                      rows={2}
                      maxLength={500}
                      placeholder="Short note on product quality or ranges used..."
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">Product Brands</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        value={brandInput}
                        onChange={(e) => setBrandInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            const trimmed = brandInput.trim().replace(/,+$/, "");
                            if (!trimmed) return;
                            const current = psSec.productBrands || [];
                            if (!current.includes(trimmed)) {
                              updatePs({ ...psSec, productBrands: [...current, trimmed] });
                            }
                            setBrandInput("");
                          }
                        }}
                        placeholder="Type a brand name and press Enter..."
                        className="h-8 text-xs bg-background"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs shrink-0"
                        onClick={() => {
                          const trimmed = brandInput.trim().replace(/,+$/, "");
                          if (!trimmed) return;
                          const current = psSec.productBrands || [];
                          if (!current.includes(trimmed)) {
                            updatePs({ ...psSec, productBrands: [...current, trimmed] });
                          }
                          setBrandInput("");
                        }}
                      >
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Add
                      </Button>
                    </div>

                    {(psSec.productBrands || []).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(psSec.productBrands || []).map((brand, bIdx) => (
                          <span
                            key={`${brand}-${bIdx}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFAC2A]/45 bg-[#DFAC2A]/10 px-2.5 py-1 text-xs text-foreground"
                          >
                            <span>{brand}</span>
                            <button
                              type="button"
                              onClick={() =>
                                updatePs({
                                  ...psSec,
                                  productBrands: (psSec.productBrands || []).filter(
                                    (_, i) => i !== bIdx,
                                  ),
                                })
                              }
                              className="text-muted-foreground hover:text-destructive"
                              aria-label={`Remove ${brand}`}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ================================================================ */}
        {/* SECTION 6: CONTACT & ZERO-OTP LEAD FORM                          */}
        {/* ================================================================ */}
        <section
          id="sec-contact"
          className="rounded-2xl border border-border/70 bg-card/80 p-5 sm:p-6 shadow-sm"
        >
          <FormSectionHeader
            id="sec-contact"
            title="6. Contact & Direct Lead Capture (No OTP)"
            icon={<PhoneCall className="h-3.5 w-3.5" />}
            subtitle="Right-hand Contact box on the detail page — 3-field direct lead form + Office WhatsApp + Email."
            isExpanded={expandedSections["sec-contact"]}
            isVisible={sectionVisibility["sec-contact"] !== false}
            onToggleExpanded={() => toggleExpanded("sec-contact")}
            onToggleVisibility={(v) => toggleVisibility("sec-contact", v)}
          />

          {expandedSections["sec-contact"] && (
            <div className="space-y-4">
              <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 px-3.5 py-2.5 text-xs text-emerald-300">
                Direct Lead Flow active: visitors submit <strong>Name, Email &amp; Mobile Number</strong> with{" "}
                <strong>zero OTP verification</strong>. Leads save straight into Admin Inquiries.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Official Contact Email</Label>
                  <Input
                    type="email"
                    value={pageData.contactEmail || ""}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, contactEmail: e.target.value }))
                    }
                    placeholder="info@vilaasaestates.com"
                    className="bg-background/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Office WhatsApp Number (Not Personal)
                  </Label>
                  <Input
                    value={pageData.contactWhatsapp || ""}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, contactWhatsapp: e.target.value }))
                    }
                    placeholder="e.g. +91 7550311123"
                    className="bg-background/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Display Call Number (Optional)
                  </Label>
                  <Input
                    value={pageData.contactPhone || ""}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, contactPhone: e.target.value }))
                    }
                    placeholder="Leave blank to use Office WhatsApp number"
                    className="bg-background/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Primary CTA Button Text</Label>
                  <Input
                    value={pageData.contactCtaLabel || ""}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, contactCtaLabel: e.target.value }))
                    }
                    placeholder="To Know More Details"
                    className="bg-background/60"
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ================================================================ */}
        {/* SECTION 7: SLIDESHOW & PHOTO GALLERY (10MB LIMIT)                */}
        {/* ================================================================ */}
        <section
          id="sec-gallery"
          className="rounded-2xl border border-border/70 bg-card/80 p-5 sm:p-6 shadow-sm"
        >
          <FormSectionHeader
            id="sec-gallery"
            title="7. Top Slideshow & Photo Gallery (Up to 10MB)"
            icon={<ImageIcon className="h-3.5 w-3.5" />}
            subtitle={`Check "Slideshow" on 2–3 photos for the auto-fading hero carousel (${slideshowCount} selected). All images display in the lower Gallery.`}
            isExpanded={expandedSections["sec-gallery"]}
            isVisible={sectionVisibility["sec-gallery"] !== false}
            onToggleExpanded={() => toggleExpanded("sec-gallery")}
            onToggleVisibility={(v) => toggleVisibility("sec-gallery", v)}
          />

          {expandedSections["sec-gallery"] && (
            <div className="space-y-4">
              <div className="max-w-md space-y-1.5">
                <Label className="text-xs font-semibold">
                  Gallery Label (Optional — shown above the peek gallery; empty = no label)
                </Label>
                <Input
                  value={pageData.galleryLabel || ""}
                  onChange={(e) =>
                    setPageData((p) => ({ ...p, galleryLabel: e.target.value }))
                  }
                  placeholder="Optional label above gallery"
                  maxLength={120}
                  className="bg-background/60"
                />
              </div>

              {/* Upload dropzone + URL paste */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  void handleGalleryUpload(e.dataTransfer.files);
                }}
                className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border/80 bg-background/40 p-6 text-center hover:border-primary/60 transition-colors"
              >
                <Upload className="h-6 w-6 text-primary" />
                <p className="text-xs font-medium text-foreground">
                  Drag &amp; drop franchise photos here, or click to upload (JPG / PNG / WebP, max <strong>10MB</strong> each)
                </p>
                <label className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
                  {uploadingGallery ? "Uploading..." : "Select Photos"}
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingGallery}
                    onChange={(e) => void handleGalleryUpload(e.target.files)}
                  />
                </label>
              </div>

              <div className="flex items-center gap-2">
                <Input
                  value={pasteImageUrl}
                  onChange={(e) => setPasteImageUrl(e.target.value)}
                  placeholder="Or paste an image URL (https://...) and click Add"
                  className="h-9 text-xs bg-background/60"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddImageUrl}
                  className="h-9 text-xs shrink-0"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add URL
                </Button>
              </div>

              {/* Image Grid */}
              {pageData.galleryImages.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pageData.galleryImages.map((img, idx) => (
                    <div
                      key={img.id || idx}
                      className="rounded-xl border border-border/70 bg-background/60 overflow-hidden flex flex-col"
                    >
                      <div className="relative aspect-[16/10] bg-black/40 overflow-hidden">
                        <img
                          src={img.url}
                          alt={img.caption || `Gallery ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute top-2 left-2 flex flex-wrap gap-1.5">
                          {img.isHero && (
                            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-black shadow">
                              Hero Cover
                            </span>
                          )}
                          {img.inSlideshow && (
                            <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-black shadow">
                              Slideshow
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-3 space-y-2.5 flex-1 flex flex-col justify-between">
                        <Input
                          value={img.caption}
                          onChange={(e) => {
                            const next = pageData.galleryImages.map((g, i) =>
                              i === idx ? { ...g, caption: e.target.value } : g,
                            );
                            setPageData((p) => ({ ...p, galleryImages: next }));
                          }}
                          placeholder="Photo caption..."
                          className="h-7 text-[11px]"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-border/50">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                const updated = pageData.galleryImages.map((g, i) => ({
                                  ...g,
                                  isHero: i === idx,
                                }));
                                setPageData((p) => ({
                                  ...p,
                                  heroImage: img.url,
                                  galleryImages: updated,
                                }));
                              }}
                              className={`inline-flex min-h-[34px] items-center gap-1 rounded px-2.5 py-1.5 text-[10px] font-semibold transition-colors ${
                                img.isHero
                                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                                  : "bg-muted/50 text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              <Star className="h-3 w-3" />
                              Cover
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                const updated = pageData.galleryImages.map((g, i) =>
                                  i === idx ? { ...g, inSlideshow: !g.inSlideshow } : g,
                                );
                                setPageData((p) => ({ ...p, galleryImages: updated }));
                              }}
                              className={`inline-flex min-h-[34px] items-center gap-1 rounded px-2.5 py-1.5 text-[10px] font-semibold transition-colors ${
                                img.inSlideshow
                                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                                  : "bg-muted/50 text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              <PlayCircle className="h-3 w-3" />
                              Slideshow
                            </button>
                          </div>

                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => moveGalleryItem(idx, -1)}
                              disabled={idx === 0}
                              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded p-1.5 text-muted-foreground hover:text-foreground disabled:opacity-30"
                              title="Move earlier"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveGalleryItem(idx, 1)}
                              disabled={idx === pageData.galleryImages.length - 1}
                              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded p-1.5 text-muted-foreground hover:text-foreground disabled:opacity-30"
                              title="Move later"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const remaining = pageData.galleryImages.filter(
                                  (_, i) => i !== idx,
                                );
                                setPageData((p) => ({
                                  ...p,
                                  heroImage:
                                    p.heroImage === img.url
                                      ? remaining[0]?.url || ""
                                      : p.heroImage,
                                  galleryImages: remaining,
                                }));
                              }}
                              className="p-1 text-muted-foreground hover:text-destructive"
                              title="Remove image"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* ================================================================ */}
        {/* SECTION 8: FAQs MANAGER (3 UPFRONT + "MORE" TOGGLE)              */}
        {/* ================================================================ */}
        <section
          id="sec-faqs"
          className="rounded-2xl border border-border/70 bg-card/80 p-5 sm:p-6 shadow-sm"
        >
          <FormSectionHeader
            id="sec-faqs"
            title="8. Frequently Asked Questions (3 Upfront + More)"
            icon={<HelpCircle className="h-3.5 w-3.5" />}
            subtitle="Supports 28+ FAQs with 1-click Bulk Paste from Word."
            isExpanded={expandedSections["sec-faqs"]}
            isVisible={sectionVisibility["sec-faqs"] !== false}
            onToggleExpanded={() => toggleExpanded("sec-faqs")}
            onToggleVisibility={(v) => toggleVisibility("sec-faqs", v)}
          />

          {expandedSections["sec-faqs"] && (
            <div className="space-y-5">
              <div className="max-w-xs space-y-1.5">
                <Label className="text-xs font-semibold">
                  FAQs shown before &apos;More&apos;
                </Label>
                <Input
                  type="number"
                  min={1}
                  max={50}
                  step={1}
                  value={pageData.faqInitialCount ?? ""}
                  onChange={(e) => {
                    const raw = e.target.value;
                    const n = Math.floor(Number(raw));
                    setPageData((p) => ({
                      ...p,
                      faqInitialCount:
                        raw === "" || !Number.isFinite(n) || n < 1
                          ? undefined
                          : Math.min(50, n),
                    }));
                  }}
                  placeholder="4"
                  className="bg-background/60"
                />
                <p className="text-[11px] text-muted-foreground">
                  1–50. Leave empty to use the default (4).
                </p>
              </div>
              <FranchiseFaqManager
                faqs={faqs}
                onChange={(next) => setPageData((p) => ({ ...p, faqs: next }))}
              />
            </div>
          )}
        </section>

        {/* ================================================================ */}
        {/* SECTION 9 (OPTIONAL): GOVERNANCE & SUPPORT CARDS                 */}
        {/* ================================================================ */}
        <section
          id="sec-governance"
          className="rounded-2xl border border-border/70 bg-card/80 p-5 sm:p-6 shadow-sm"
        >
          <FormSectionHeader
            id="sec-governance"
            title="9. Optional Handholding & Governance Cards"
            icon={<ShieldCheck className="h-3.5 w-3.5" />}
            subtitle="Off by default. Turn Public for franchises needing SOP or operational support cards."
            isExpanded={expandedSections["sec-governance"]}
            isVisible={sectionVisibility["sec-governance"] === true}
            onToggleExpanded={() => toggleExpanded("sec-governance")}
            onToggleVisibility={(v) => toggleVisibility("sec-governance", v)}
          />

          {expandedSections["sec-governance"] && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Section Heading</Label>
                  <Input
                    value={pageData.ecosystemHeading}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, ecosystemHeading: e.target.value }))
                    }
                    placeholder="e.g. Handholding & Governance"
                    className="bg-background/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Eyebrow Label</Label>
                  <Input
                    value={pageData.ecosystemSubheading}
                    onChange={(e) =>
                      setPageData((p) => ({ ...p, ecosystemSubheading: e.target.value }))
                    }
                    placeholder="e.g. Operational Excellence"
                    className="bg-background/60"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs"
                  onClick={() => {
                    const card: SupportCard = {
                      id: `eco-${Date.now()}`,
                      title: "",
                      description: "",
                      icon: "verified",
                    };
                    setPageData((p) => ({
                      ...p,
                      ecosystemCards: [...p.ecosystemCards, card],
                    }));
                  }}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add Governance Card
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pageData.ecosystemCards.map((card, idx) => (
                  <div
                    key={card.id || idx}
                    className="rounded-xl border border-border/60 bg-background/50 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <select aria-label="Card icon"
                        value={card.icon || "verified"}
                        onChange={(e) => {
                          const next = pageData.ecosystemCards.map((c, i) =>
                            i === idx ? { ...c, icon: e.target.value } : c,
                          );
                          setPageData((p) => ({ ...p, ecosystemCards: next }));
                        }}
                        className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                      >
                        {COMMON_ICONS.map((ic) => (
                          <option key={ic} value={ic}>
                            {ic}
                          </option>
                        ))}
                      </select>
                      <Input
                        value={card.title}
                        onChange={(e) => {
                          const title = e.target.value;
                          const detected = detectIconFromKeyword(title, card.icon);
                          const next = pageData.ecosystemCards.map((c, i) =>
                            i === idx ? { ...c, title, icon: detected } : c,
                          );
                          setPageData((p) => ({ ...p, ecosystemCards: next }));
                        }}
                        placeholder="e.g. SOP-Led Operations / CCTV & ERP Access"
                        className="h-8 text-xs font-semibold flex-1"
                      />
                      <button aria-label="Remove ecosystem card"
                        type="button"
                        onClick={() =>
                          setPageData((p) => ({
                            ...p,
                            ecosystemCards: p.ecosystemCards.filter((_, i) => i !== idx),
                          }))
                        }
                        className="p-1 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <textarea
                      value={card.description}
                      onChange={(e) => {
                        const next = pageData.ecosystemCards.map((c, i) =>
                          i === idx ? { ...c, description: e.target.value } : c,
                        );
                        setPageData((p) => ({ ...p, ecosystemCards: next }));
                      }}
                      rows={2}
                      placeholder="Short 1-line explanation..."
                      className="w-full rounded-md border border-input bg-background/80 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Sticky Bottom Save Footer */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              handleBackNavigation(
                isEditMode ? `/admin/franchises/${id}` : "/admin/franchises",
              )
            }
            className="min-h-[42px] w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={saving}
            className="bg-primary text-primary-foreground hover:bg-primary/90 min-h-[42px] w-full sm:w-auto sm:min-w-[160px]"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? "Saving..." : isEditMode ? "Save Franchise CMS" : "Publish Franchise"}
          </Button>
        </div>
      </form>

      <UnsavedChangesDialog
        isOpen={showDiscardModal}
        onClose={handleStay}
        onConfirmDiscard={handleConfirmDiscard}
      />
    </div>
  );
};
