import { useEffect, useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Images,
  Layers,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import NotFound from "@/pages/NotFound";
import { FranchiseInquiryCard } from "@/components/FranchiseInquiryCard";
import { FranchiseInquiryModal } from "@/components/FranchiseInquiryModal";
import { GroupedInvestmentTable } from "@/components/GroupedInvestmentTable";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cdn } from "@/lib/cdn";
import { useFranchise } from "@/hooks/useNewFranchise";
import {
  DEFAULT_ESTIMATOR_CONFIG,
  DEFAULT_FRANCHISE_SECTION_VISIBILITY,
  formatInrCompact,
  type ReturnsEstimatorConfig,
} from "@/admin/lib/franchisePageHelpers";

const ReturnsEstimatorWidget = ({
  config,
}: {
  config: ReturnsEstimatorConfig;
}) => {
  const minL = Math.max(10, config.minLakhs || 75);
  const maxL = Math.max(minL + 25, config.maxLakhs || 300);
  const stepL = Math.max(5, config.stepLakhs || 25);
  const [amountLakhs, setAmountLakhs] = useState<number>(
    Math.min(maxL, Math.max(minL, config.defaultLakhs || 100)),
  );

  const presets = useMemo(() => {
    const candidates = [75, 100, 150, 200, 250, 300].filter(
      (v) => v >= minL && v <= maxL,
    );
    return candidates.length > 0 ? candidates : [minL, maxL];
  }, [minL, maxL]);

  const capitalInr = amountLakhs * 100000;
  const monthlyPayout = Math.round(
    capitalInr * ((config.monthlyRatePercent || 2) / 100),
  );
  const annualPayout = Math.round(
    capitalInr * ((config.annualRatePercent || 24) / 100),
  );

  return (
    <div className="mt-6 rounded-lg border border-gold/25 bg-[#09150f] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calculator className="h-4 w-4 text-gold" />
          <h4 className="text-sm font-semibold text-foreground">
            Quick Returns Estimator
          </h4>
        </div>
        <span className="text-[11px] text-muted-foreground">
          Illustrative minimum protection ({config.monthlyRatePercent}% monthly /{" "}
          {config.annualRatePercent}% annually)
        </span>
      </div>

      {/* Preset Investment Chips */}
      <div className="flex flex-wrap gap-2">
        {presets.map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => setAmountLakhs(val)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              amountLakhs === val
                ? "bg-gold text-gold-foreground"
                : "border border-border/80 bg-background/60 text-muted-foreground hover:border-gold/50 hover:text-foreground"
            }`}
          >
            {formatInrCompact(val * 100000)}
          </button>
        ))}
      </div>

      <input
        type="range"
        min={minL}
        max={maxL}
        step={stepL}
        value={amountLakhs}
        onChange={(e) => setAmountLakhs(Number(e.target.value))}
        aria-label="Investment amount in INR Lakhs"
        className="w-full accent-primary cursor-pointer"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-lg border border-border/60 bg-background/50 p-4">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Selected Investment
          </span>
          <p className="mt-1 font-display tabular-nums text-2xl font-medium text-gold">
            {formatInrCompact(capitalInr)}
          </p>
        </div>
        <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Est. Monthly Payout ({config.monthlyRatePercent}%)
          </span>
          <p className="mt-1 font-display tabular-nums text-2xl font-medium text-primary">
            ₹{monthlyPayout.toLocaleString("en-IN")}
            <span className="text-xs font-sans text-muted-foreground"> / mo</span>
          </p>
        </div>
        <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Est. Annual Payout ({config.annualRatePercent}%)
          </span>
          <p className="mt-1 font-display tabular-nums text-2xl font-medium text-primary">
            ₹{annualPayout.toLocaleString("en-IN")}
            <span className="text-xs font-sans text-muted-foreground"> / yr</span>
          </p>
        </div>
      </div>
    </div>
  );
};

const FranchiseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: franchise, isLoading, isError } = useFranchise(id);

  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [heroHovered, setHeroHovered] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== "undefined" ? document.visibilityState === "hidden" : false,
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [modelInfoOpen, setModelInfoOpen] = useState(false);
  const [showAllFaqs, setShowAllFaqs] = useState(false);
  const [leadModal, setLeadModal] = useState<{
    open: boolean;
    interest: string;
    ctaSource: "hero" | "fofo_card";
    ctaLabel?: string;
  }>({ open: false, interest: "GENERAL", ctaSource: "hero" });
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const page = franchise?.franchisePage || null;
  const visibility = useMemo(
    () => ({
      ...DEFAULT_FRANCHISE_SECTION_VISIBILITY,
      ...(page?.sectionVisibility || {}),
    }),
    [page?.sectionVisibility],
  );

  // Full gallery list (falls back to heroImage if no gallery items exist)
  const galleryPhotos = useMemo(() => {
    const gallery = (page?.galleryImages || []).filter((g) => g.url);
    if (gallery.length > 0) {
      return [...gallery].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
    }
    const mediaPhotos = (franchise?.galleryImages || []).map((g, i) => ({
      id: `media-${i}`,
      url: g.image,
      caption: g.name || "",
      orderIndex: i,
    }));
    if (mediaPhotos.length > 0) return mediaPhotos;
    if (franchise?.heroImage) {
      return [
        {
          id: "hero-fallback",
          url: franchise.heroImage,
          caption: franchise.name,
          orderIndex: 0,
        },
      ];
    }
    return [];
  }, [page?.galleryImages, franchise?.galleryImages, franchise?.heroImage, franchise?.name]);

  // Respect prefers-reduced-motion & pause autoplay when browser tab is hidden
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibility = () => setIsTabHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (heroSlideIdx >= galleryPhotos.length && galleryPhotos.length > 0) {
      setHeroSlideIdx(0);
    }
  }, [galleryPhotos.length, heroSlideIdx]);

  useEffect(() => {
    if (
      galleryPhotos.length <= 1 ||
      heroHovered ||
      isTabHidden ||
      prefersReducedMotion ||
      lightboxIdx !== null
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % galleryPhotos.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [
    galleryPhotos.length,
    heroHovered,
    isTabHidden,
    prefersReducedMotion,
    lightboxIdx,
  ]);

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % galleryPhotos.length,
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + galleryPhotos.length) % galleryPhotos.length,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, galleryPhotos.length]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-sm uppercase tracking-[0.2em] text-muted-foreground animate-pulse">
          Loading Franchise Details...
        </div>
      </div>
    );
  }

  if (isError || !franchise || page?.isComingSoon) {
    if (page?.isComingSoon) {
      return <NotFound />;
    }
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center px-4 text-center space-y-4">
          <h1 className="font-luxia text-3xl text-foreground">
            Franchise Opportunity Not Found
          </h1>
          <Link
            to="/domestic/franchise"
            className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-gold-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Franchise Opportunities
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const title = page?.mainHeadline || franchise.name;
  const subtitle = page?.subheading || franchise.tagline || "";
  const verticalBadge = page?.verticalLabel || franchise.category;
  const locationLine = page?.cardLocations || franchise.location;
  const attractionHooks = page?.attractionHooks || [];
  const opModels = page?.operatingModels;
  const invModule = page?.investmentModule;
  const aboutSec = page?.aboutSection;
  const psSec = page?.productsServices;
  const faqs = page?.faqs || [];
  const statBoxes = (page?.statBoxes || []).filter(
    (s) => s.value?.trim() || s.label?.trim(),
  );
  const governanceCards = page?.ecosystemCards || [];

  const showHero = visibility["sec-hero"] !== false;
  const showStats = visibility["sec-stats"] !== false && statBoxes.length > 0;
  const showModels =
    visibility["sec-operating-models"] !== false &&
    Boolean(opModels?.cards && opModels.cards.length > 0);
  const hasGroupedInvestmentRows =
    invModule?.layout === "grouped" &&
    Boolean(invModule.groups?.some((g) => g.rows && g.rows.length > 0));
  const hasFlatInvestmentRows = Boolean(invModule?.rows && invModule.rows.length > 0);
  const showInvestmentTable =
    visibility["sec-investment-module"] !== false &&
    Boolean(
      invModule &&
        invModule.columns.length > 0 &&
        (hasGroupedInvestmentRows || hasFlatInvestmentRows),
    );
  const hasAboutContent = Boolean(
    aboutSec?.legalEntity ||
      aboutSec?.intro ||
      aboutSec?.missionQuote ||
      (aboutSec?.bullets && aboutSec.bullets.length > 0) ||
      (franchise.description && franchise.description.length > 0),
  );
  const hasProductsStrip = Boolean(
    psSec?.productsLine?.trim() ||
      (psSec?.productBrands && psSec.productBrands.length > 0),
  );
  const hasPsContent = Boolean(
    (psSec?.groups && psSec.groups.length > 0) || hasProductsStrip,
  );
  const showAboutPs =
    visibility["sec-about-ps"] !== false && (hasAboutContent || hasPsContent);
  const showContact = visibility["sec-contact"] !== false;
  const showGallery =
    visibility["sec-gallery"] !== false && galleryPhotos.length > 0;
  const showFaqs = visibility["sec-faqs"] !== false && faqs.length > 0;
  const showGovernance =
    visibility["sec-governance"] === true && governanceCards.length > 0;

  const faqJsonLd = (() => {
    if (!showFaqs) return null;
    const mainEntity = faqs
      .filter((f) => f.question?.trim() && f.answer?.trim())
      .map((f) => ({
        "@type": "Question",
        name: f.question.trim(),
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer.trim(),
        },
      }));
    if (mainEntity.length === 0) return null;
    return JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity,
    }).replace(/</g, "\\u003c");
  })();

  const faqPreviewCount =
    page?.faqInitialCount && page.faqInitialCount > 0 ? page.faqInitialCount : 4;
  const displayedFaqs = showAllFaqs ? faqs : faqs.slice(0, faqPreviewCount);
  const remainingFaqCount = Math.max(0, faqs.length - faqPreviewCount);

  const scrollToContact = () => {
    document
      .getElementById("franchise-contact-card")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <SEO
        title={`${page?.pageTitle || title} | Vilaasa Estates`}
        description={
          subtitle ||
          `Explore the ${title} franchise opportunity with transparent investment structure and structured monthly returns.`
        }
        canonical={`https://www.vilaasaestates.com/franchise/${franchise.id}`}
      />
      {faqJsonLd && (
        <Helmet>
          <script type="application/ld+json">{faqJsonLd}</script>
        </Helmet>
      )}
      <Navbar />

      {/* ================================================================== */}
      {/* 1. FULL-BLEED HERO BACKGROUND SLIDESHOW                            */}
      {/* ================================================================== */}
      {showHero && (
        <header
          id="franchise-hero-slideshow"
          className="relative min-h-[72vh] md:min-h-[82vh] flex flex-col justify-between overflow-hidden border-b border-border/50 bg-[#070D0A] pt-24 pb-10 md:pt-28 md:pb-14"
          onMouseEnter={() => setHeroHovered(true)}
          onMouseLeave={() => setHeroHovered(false)}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null || galleryPhotos.length <= 1) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
            const delta = endX - touchStartXRef.current;
            touchStartXRef.current = null;
            if (Math.abs(delta) < 40) return;
            if (delta < 0) {
              setHeroSlideIdx((prev) => (prev + 1) % galleryPhotos.length);
            } else {
              setHeroSlideIdx(
                (prev) => (prev - 1 + galleryPhotos.length) % galleryPhotos.length,
              );
            }
          }}
        >
          {/* Full-Bleed Cross-Fading Background Images */}
          {showGallery && galleryPhotos.length > 0 && (
            <div className="absolute inset-0 z-0">
              {galleryPhotos.map((photo, idx) => {
                const src800 = cdn(photo.url, 800);
                const src1600 = cdn(photo.url, 1600);
                const src2400 = cdn(photo.url, 2400);
                const isCloudinary = src1600 !== photo.url;
                return (
                  <img
                    key={photo.id || idx}
                    src={src1600}
                    srcSet={
                      isCloudinary
                        ? `${src800} 800w, ${src1600} 1600w, ${src2400} 2400w`
                        : undefined
                    }
                    sizes="100vw"
                    loading={idx === 0 ? "eager" : "lazy"}
                    alt={photo.caption?.trim() || title}
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                      idx === heroSlideIdx ? "opacity-100" : "opacity-0 pointer-events-none"
                    }`}
                  />
                );
              })}
              {/* Calibrated Dark-Emerald Luxury Scrims */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#070D0A]/92 via-[#070D0A]/65 to-[#070D0A]/30" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070D0A] via-[#070D0A]/25 to-[#070D0A]/60" />
            </div>
          )}

          {/* Top Bar: Breadcrumb & Optional Brand Logo */}
          <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 md:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Link
                to="/domestic/franchise"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAFAFA]/85 backdrop-blur-sm hover:border-[#DFAC2A]/60 hover:text-[#DFAC2A] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Franchise Opportunities
              </Link>

              {page?.brandGroupLogo && (
                <img
                  src={page.brandGroupLogo}
                  alt={page.brandGroup || title}
                  className="h-14 sm:h-16 w-auto object-contain drop-shadow"
                />
              )}
            </div>
          </div>

          {/* Bottom Foreground Split: Hero Copy (Left) + Slideshow Controls (Right) */}
          <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 md:px-8 mt-auto pt-12 md:pt-20 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-2xl space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  {verticalBadge && (
                    <span className="rounded-full border border-[#DFAC2A]/45 bg-black/50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#DFAC2A] backdrop-blur-sm">
                      {verticalBadge}
                    </span>
                  )}
                  {page?.cardRoiLabel && (
                    <span className="rounded-full border border-[#12D363]/45 bg-black/50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#12D363] backdrop-blur-sm">
                      {page.cardRoiLabel}
                    </span>
                  )}
                </div>

                <h1 className="font-luxia text-3xl sm:text-5xl xl:text-6xl font-light leading-[1.08] tracking-[-0.02em] text-[#FAFAFA] drop-shadow">
                  {title}
                  {page?.heroAccent && (
                    <span className="mt-2 block font-serif text-2xl sm:text-3xl italic font-normal tracking-normal text-[#12D363]">
                      {page.heroAccent}
                    </span>
                  )}
                </h1>

                {subtitle && (
                  <p className="text-sm sm:text-base font-light leading-relaxed text-[#FAFAFA]/85 drop-shadow">
                    {subtitle}
                  </p>
                )}

                {locationLine && (
                  <p className="flex items-start gap-2 text-xs text-[#FAFAFA]/75">
                    <MapPin className="h-4 w-4 text-[#DFAC2A] shrink-0 mt-0.5" />
                    <span>{locationLine}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {showContact && (
                    <button
                      type="button"
                      onClick={() =>
                        setLeadModal({
                          open: true,
                          interest: "GENERAL",
                          ctaSource: "hero",
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-lg bg-[#DFAC2A] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-black transition-colors hover:bg-[#DFAC2A]/90"
                    >
                      {page?.contactCtaLabel || "Know more details"}
                    </button>
                  )}
                  {showInvestmentTable && (
                    <a
                      href="#investment"
                      className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-black/45 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAFAFA] backdrop-blur-sm transition-colors hover:border-[#DFAC2A]/70 hover:text-[#DFAC2A]"
                    >
                      View Investment Table
                    </a>
                  )}
                </div>
              </div>

              {/* Slideshow Controls & Lightbox Trigger */}
              {showGallery && galleryPhotos.length > 0 && (
                <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
                  {galleryPhotos[heroSlideIdx]?.caption?.trim() && (
                    <p className="max-w-xs truncate rounded-md bg-black/50 px-3 py-1 text-xs text-[#FAFAFA]/85 backdrop-blur-sm lg:text-right">
                      {galleryPhotos[heroSlideIdx].caption}
                    </p>
                  )}

                  {galleryPhotos.length > 1 && (
                    <div
                      className="flex items-center gap-1.5"
                      role="tablist"
                      aria-label="Hero slideshow"
                    >
                      {galleryPhotos.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          role="tab"
                          aria-selected={idx === heroSlideIdx}
                          aria-label={`Go to slide ${idx + 1}`}
                          onClick={() => setHeroSlideIdx(idx)}
                          className={`h-1.5 rounded-full transition-all ${
                            idx === heroSlideIdx
                              ? "w-6 bg-[#DFAC2A]"
                              : "w-1.5 bg-white/40 hover:bg-white/70"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Attraction Hook Strip */}
            {attractionHooks.length > 0 && (
              <div
                className={`grid gap-3 pt-2 ${
                  attractionHooks.length <= 3
                    ? "grid-cols-1 sm:grid-cols-3"
                    : "grid-cols-2 lg:grid-cols-4"
                }`}
              >
                {attractionHooks.map((hook, idx) => (
                  <div
                    key={hook.id || idx}
                    className="rounded-lg border border-[#12D363]/25 bg-[#0B130F]/80 backdrop-blur-sm px-4 py-3.5 flex flex-col justify-center"
                  >
                    {hook.highlight && (
                      <span className="text-sm sm:text-base font-bold text-[#12D363]">
                        {hook.highlight}
                      </span>
                    )}
                    <span className="text-xs sm:text-sm font-medium text-[#FAFAFA]/90 mt-0.5">
                      {hook.title}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </header>
      )}

      <main className="mx-auto max-w-[1360px] px-4 md:px-8 py-14 md:py-20 space-y-16 md:space-y-20">
        {/* ================================================================== */}
        {/* 1B. STAT BOXES (HIGHLIGHT METRICS BEFORE OPERATING MODELS)         */}
        {/* ================================================================== */}
        {showStats && (
          <section id="franchise-stats" aria-label="Key figures">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {statBoxes.slice(0, 4).map((stat, idx) => (
                <div
                  key={stat.id || idx}
                  className={`min-w-0 rounded-lg border p-5 lg:p-7 flex flex-col transition-colors ${
                    stat.highlight
                      ? "border-[#DFAC2A]/70 bg-[#DFAC2A]/[0.07]"
                      : "border-border/70 bg-[#0B130F]"
                  }`}
                >
                  <p className="font-display tabular-nums font-medium text-[#DFAC2A] leading-tight text-3xl md:text-[clamp(1.25rem,2.6vw,2.25rem)] [overflow-wrap:anywhere]">
                    {stat.value}
                  </p>
                  {stat.label && (
                    <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#81988C]">
                      {stat.label}
                    </p>
                  )}
                  {stat.note && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#81988C]/90">
                      {stat.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================================================================== */}
        {/* 2. OPERATING MODELS (FOCO | FOFO — FACTUAL OVERVIEW ONLY)          */}
        {/* ================================================================== */}
        {showModels && opModels && (
          <section id="operating-models" className="space-y-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2 max-w-3xl">
                <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
                  <Layers className="h-3.5 w-3.5" />
                  Business Model
                </span>
                <h2 className="font-luxia text-3xl sm:text-4xl font-light text-foreground">
                  {opModels.heading || "Operating Model"}
                </h2>
                {opModels.subheading && (
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {opModels.subheading}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setModelInfoOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DFAC2A]/45 bg-[#0B130F] px-4 py-2 text-xs font-semibold text-[#DFAC2A] transition-colors hover:bg-[#DFAC2A]/10"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>FOCO vs FOFO?</span>
              </button>
            </div>

            <div
              className={`grid gap-6 ${
                opModels.cards.length === 1
                  ? "grid-cols-1 max-w-3xl"
                  : "grid-cols-1 md:grid-cols-2"
              }`}
            >
              {opModels.cards.map((card, idx) => (
                <div
                  key={card.id || idx}
                  className={`rounded-lg border bg-gradient-to-b from-[#0b1711] to-[#07100c] p-6 sm:p-7 space-y-4 ${
                    card.detailsOnRequest
                      ? "border-dashed border-gold/40"
                      : "border-gold/25"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-4">
                    <div>
                      <h3 className="font-luxia text-2xl font-light text-foreground">
                        {card.title}
                      </h3>
                      {card.subtitle && (
                        <p className="text-xs text-gold mt-0.5 font-medium">
                          {card.subtitle}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {card.badge && (
                        <span className="rounded-full border border-primary/35 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                          {card.badge}
                        </span>
                      )}
                      {card.tag && (
                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                            card.tagTone === "gold"
                              ? "border border-gold/60 text-gold"
                              : "bg-primary text-primary-foreground"
                          }`}
                        >
                          {card.tag}
                        </span>
                      )}
                    </div>
                  </div>

                  {card.body && (
                    <p className="text-sm leading-relaxed text-foreground/80">
                      {card.body}
                    </p>
                  )}

                  {!card.detailsOnRequest && card.points.length > 0 && (
                    <ul className="space-y-2.5 text-sm text-foreground/85">
                      {card.points.map((pt, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {card.detailsOnRequest && (
                    <div className="space-y-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setLeadModal({
                            open: true,
                            interest: card.ctaInterest || "GENERAL",
                            ctaSource: "fofo_card",
                          })
                        }
                        className="inline-flex items-center justify-center rounded-lg bg-gold px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-gold-foreground transition-colors hover:bg-gold/90"
                      >
                        {card.ctaLabel || "Request details"}
                      </button>
                      <p className="text-[11px] text-muted-foreground">
                        Opens the lead form · interest pre-set to{" "}
                        {card.ctaInterest || "GENERAL"}
                      </p>
                    </div>
                  )}

                  {card.linkAnchor && (
                    <a
                      href={`#${card.linkAnchor.replace(/^#/, "")}`}
                      className="inline-block text-xs font-semibold text-primary hover:underline"
                    >
                      See investment structure ↓
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================================================================== */}
        {/* 3. FULL INVESTMENT STRUCTURE TABLE ("INVESTMENT MODULE")           */}
        {/* ================================================================== */}
        {showInvestmentTable && invModule && (
          <section id="investment" className="space-y-6">
            <span id="investment-structure" className="sr-only" aria-hidden="true" />
            <div className="space-y-2 max-w-3xl">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
                <Sparkles className="h-3.5 w-3.5" />
                Commercial Breakdown
              </span>
              <h2 className="font-luxia text-3xl sm:text-4xl font-light text-foreground">
                {invModule.heading || "Investment Structure"}
                {invModule.accent && (
                  <span className="ml-2.5 font-serif italic font-normal text-[#12D363]">
                    {invModule.accent}
                  </span>
                )}
              </h2>
              {invModule.subheading && (
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {invModule.subheading}
                </p>
              )}
            </div>

            {invModule.layout === "grouped" ? (
              <GroupedInvestmentTable invModule={invModule} />
            ) : (
              <>
                {/* Mobile / Tablet Stacked Cards for Flat Investment Table */}
                <div className="space-y-3 lg:hidden">
                  {invModule.rows.map((row, rowIdx) => (
                    <div
                      key={rowIdx}
                      className="rounded-lg border border-gold/25 bg-[#08120d] p-4 space-y-2.5"
                    >
                      <div className="text-sm font-semibold text-foreground border-b border-border/50 pb-2">
                        {row[0] || "—"}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {invModule.columns.slice(1).map((col, idx) => {
                          const cell = row[idx + 1] || "—";
                          const isPercent = cell.includes("%");
                          return (
                            <div
                              key={idx}
                              className="flex items-center justify-between gap-2 text-xs sm:block"
                            >
                              <span className="text-[10px] font-bold uppercase tracking-wider text-gold/90 sm:block">
                                {col}
                              </span>
                              <span
                                className={
                                  isPercent
                                    ? "font-semibold text-primary"
                                    : "text-foreground/90"
                                }
                              >
                                {cell}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Flat Table */}
                <div className="hidden lg:block overflow-x-auto rounded-lg border border-gold/30 bg-[#08120d] shadow-xl shadow-black/30">
                  <table className="w-full min-w-[720px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-gold/25 bg-[#0d1c15]">
                        {invModule.columns.map((col, colIdx) => (
                          <th
                            key={colIdx}
                            className={`px-4 py-4 text-[11px] font-bold uppercase tracking-[0.14em] text-gold ${
                              colIdx === 0
                                ? "sticky left-0 z-10 bg-[#0d1c15] min-w-[180px]"
                                : "whitespace-nowrap"
                            }`}
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50 text-sm">
                      {invModule.rows.map((row, rowIdx) => (
                        <tr
                          key={rowIdx}
                          className="transition-colors hover:bg-primary/5"
                        >
                          {invModule.columns.map((_, colIdx) => {
                            const cell = row[colIdx] || "—";
                            const isPercent = cell.includes("%");
                            return (
                              <td
                                key={colIdx}
                                className={`px-4 py-4 ${
                                  colIdx === 0
                                    ? "sticky left-0 z-10 bg-[#08120d] font-semibold text-foreground"
                                    : isPercent
                                    ? "font-semibold text-primary whitespace-nowrap"
                                    : "text-foreground/90 whitespace-nowrap"
                                }`}
                              >
                                {cell}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* Clean Condition / Footnote Bar */}
            {invModule.footnote && (
              <p className="rounded-lg border border-border/60 bg-card/50 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                {invModule.footnote}
              </p>
            )}

            {/* Commercial Terms Highlights Strip */}
            {invModule.termsHighlights && invModule.termsHighlights.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {invModule.termsHighlights.map((term, idx) => (
                  <div
                    key={term.id || idx}
                    className="rounded-lg border border-gold/20 bg-[#0a1610] px-5 py-4 text-center"
                  >
                    <p className="font-display tabular-nums text-2xl font-medium text-gold">
                      {term.value}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                      {term.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Optional Zero-API Returns Estimator (Admin Toggleable) */}
            {invModule.enableEstimator && (
              <ReturnsEstimatorWidget
                config={invModule.estimatorConfig || DEFAULT_ESTIMATOR_CONFIG}
              />
            )}
          </section>
        )}

        {/* ================================================================== */}
        {/* 4. BALANCED LAYOUT: ABOUT + CONTACT (ROW 1) & OFFERINGS (ROW 2)    */}
        {/* ================================================================== */}
        {(showAboutPs || showContact) && (
          <section id="about-and-contact" className="space-y-8">
            {/* Row 1: About (Left) + Direct Contact Card (Right) — balanced heights */}
            {(hasAboutContent || showContact) && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                {showAboutPs && hasAboutContent && (
                  <div
                    className={
                      showContact ? "lg:col-span-7 flex" : "lg:col-span-12 flex"
                    }
                  >
                    <div className="w-full rounded-lg border border-border/70 bg-[#08120d] p-6 sm:p-8 space-y-5 flex flex-col justify-between">
                      <div className="space-y-5">
                        <div className="space-y-1.5">
                          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
                            Brand Overview
                          </span>
                          <h2 className="font-luxia text-2xl sm:text-3xl font-light text-foreground">
                            {aboutSec?.heading || `About ${title}`}
                          </h2>
                          {aboutSec?.legalEntity && (
                            <p className="text-xs font-medium text-primary">
                              Legal Entity: {aboutSec.legalEntity}
                            </p>
                          )}
                        </div>

                        {aboutSec?.intro && (
                          <p className="text-sm leading-relaxed text-foreground/85">
                            {aboutSec.intro}
                          </p>
                        )}

                        {aboutSec?.missionQuote && (
                          <blockquote className="border-l-2 border-[#12D363] pl-4 py-1 font-serif italic text-base sm:text-lg leading-relaxed text-[#12D363]">
                            {aboutSec.missionQuote}
                          </blockquote>
                        )}

                        {aboutSec?.bullets && aboutSec.bullets.length > 0 ? (
                          <ul className="space-y-2.5 text-sm text-foreground/85">
                            {aboutSec.bullets.map((b, idx) => (
                              <li key={idx} className="flex items-start gap-2.5">
                                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                                <span className="leading-relaxed">{b}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          !aboutSec?.intro &&
                          franchise.description.length > 0 && (
                            <div className="space-y-3 text-sm leading-relaxed text-foreground/85">
                              {franchise.description.map((para, idx) => (
                                <p key={idx}>{para}</p>
                              ))}
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {showContact && (
                  <div
                    className={
                      showAboutPs && hasAboutContent
                        ? "lg:col-span-5"
                        : "lg:col-span-6 lg:col-start-4"
                    }
                  >
                    <FranchiseInquiryCard
                      franchiseName={title}
                      propertyId={franchise.propertyId}
                      contactEmail={page?.contactEmail}
                      contactWhatsapp={page?.contactWhatsapp}
                      contactPhone={page?.contactPhone}
                      ctaLabel={page?.contactCtaLabel || "Know more details"}
                      interest="GENERAL"
                      ctaSource="contact_card"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Row 2: Full-Width Products & Services (2-col groups + gold Products Used strip) */}
            {showAboutPs && hasPsContent && psSec && (
              <div className="rounded-lg border border-border/70 bg-[#08120d] p-6 sm:p-8 space-y-6">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
                    Offerings
                  </span>
                  <h2 className="font-luxia text-2xl sm:text-3xl font-light text-foreground">
                    {psSec.heading || "Products & Services"}
                  </h2>
                </div>

                {psSec.groups.length > 0 && (
                  <div
                    className={`grid gap-6 ${
                      psSec.groups.length === 1
                        ? "grid-cols-1"
                        : "grid-cols-1 md:grid-cols-2"
                    }`}
                  >
                    {psSec.groups.map((grp, idx) => (
                      <div
                        key={grp.id || idx}
                        className="rounded-lg border border-border/50 bg-[#0B130F] p-4 sm:p-5 space-y-3"
                      >
                        <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-gold">
                          {grp.title}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {grp.items.map((item, iIdx) => (
                            <span
                              key={iIdx}
                              className="rounded-lg border border-border/70 bg-background/60 px-3 py-1.5 text-xs text-foreground/90"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {hasProductsStrip && (
                  <div className="rounded-lg border border-[#DFAC2A]/45 bg-[#0C1A14] p-4 sm:p-5 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#DFAC2A]">
                      Products used
                    </h3>
                    {psSec.productsLine && (
                      <p className="text-sm leading-relaxed text-foreground/85">
                        {psSec.productsLine}
                      </p>
                    )}
                    {psSec.productBrands && psSec.productBrands.length > 0 && (
                      <p className="text-sm font-medium tracking-wide text-[#FAFAFA]">
                        {psSec.productBrands.join(" · ")}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* ================================================================== */}
        {/* OPTIONAL: GOVERNANCE & SUPPORT CARDS (OFF BY DEFAULT)              */}
        {/* ================================================================== */}
        {showGovernance && (
          <section id="governance-support" className="space-y-7">
            <div className="space-y-2 max-w-3xl">
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
                {page?.ecosystemSubheading || "Governance & Support"}
              </span>
              <h2 className="font-luxia text-3xl sm:text-4xl font-light text-foreground">
                {page?.ecosystemHeading || "Handholding & Operational Governance"}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {governanceCards.map((card, idx) => (
                <div
                  key={card.id || idx}
                  className="rounded-lg border border-border/70 bg-[#08120d] p-6 space-y-2.5"
                >
                  <span className="material-symbols-outlined text-2xl text-gold">
                    {card.icon || "verified"}
                  </span>
                  <h3 className="text-base font-semibold text-foreground">
                    {card.title}
                  </h3>
                  {card.description && (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {card.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================================================================== */}
        {/* 5. PHOTO GALLERY + LIGHTBOX                                        */}
        {/* ================================================================== */}
        {showGallery && (
          <section id="franchise-gallery" className="space-y-7">
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
                {page?.galleryLabel?.trim() || "Visual Showcase"}
              </span>
              <h2 className="font-luxia text-3xl sm:text-4xl font-light text-foreground">
                Photo Gallery
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {galleryPhotos.map((photo, idx) => (
                <button
                  key={photo.id || idx}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-border/70 bg-[#0a140f] text-left focus:outline-none focus:ring-2 focus:ring-gold"
                >
                  <img
                    src={cdn(photo.url, 800)}
                    alt={photo.caption || `${title} photo ${idx + 1}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {photo.caption && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3">
                      <p className="text-xs font-medium text-white/95 truncate">
                        {photo.caption}
                      </p>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ================================================================== */}
        {/* 6. EXPANDABLE FAQs (FIRST 3 UPFRONT + "MORE" TOGGLE)               */}
        {/* ================================================================== */}
        {showFaqs && (
          <section id="franchise-faqs" className="space-y-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
                  Investor Clarity
                </span>
                <h2 className="font-luxia text-3xl sm:text-4xl font-light text-foreground">
                  Frequently Asked Questions
                </h2>
              </div>
              <span className="text-xs text-muted-foreground">
                Showing {displayedFaqs.length} of {faqs.length} questions
              </span>
            </div>

            <div className="space-y-3">
              {displayedFaqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.id || idx}
                    className="rounded-lg border border-border/70 bg-[#08120d] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-white/[0.02] transition-colors"
                    >
                      <span className="text-sm font-medium text-foreground">
                        <span className="text-gold mr-2 font-mono text-xs">
                          {String(idx + 1).padStart(2, "0")}.
                        </span>
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-gold shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-border/50 px-5 py-4 text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {remainingFaqCount > 0 && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setShowAllFaqs((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-gold transition-colors hover:bg-gold/20"
                >
                  {showAllFaqs
                    ? "Show Fewer FAQs"
                    : `Show More FAQs (+${remainingFaqCount})`}
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      showAllFaqs ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Gallery Lightbox Modal */}
      {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close gallery"
            className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>

          {galleryPhotos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx(
                    (lightboxIdx - 1 + galleryPhotos.length) %
                      galleryPhotos.length,
                  );
                }}
                aria-label="Previous photo"
                className="absolute left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % galleryPhotos.length);
                }}
                aria-label="Next photo"
                className="absolute right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl max-h-[85vh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={cdn(galleryPhotos[lightboxIdx].url, 1600)}
              alt={galleryPhotos[lightboxIdx].caption || title}
              className="max-h-[78vh] w-auto rounded-lg object-contain"
            />
            {galleryPhotos[lightboxIdx].caption && (
              <p className="text-xs text-white/85">
                {galleryPhotos[lightboxIdx].caption} ({lightboxIdx + 1} /{" "}
                {galleryPhotos.length})
              </p>
            )}
          </div>
        </div>
      )}

      <Dialog open={modelInfoOpen} onOpenChange={setModelInfoOpen}>
        <DialogContent className="max-w-lg flex flex-col overflow-hidden border border-[#DFAC2A]/30 bg-[#0B130F] text-[#FAFAFA]">
          <DialogHeader className="space-y-1.5 pr-8">
            <DialogTitle className="font-luxia text-2xl font-light text-[#FAFAFA]">
              FOCO vs FOFO — <span className="font-serif italic text-[#12D363]">Quick Guide</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-[#81988C]">
              A quick factual overview of how the two franchise operating models differ.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 space-y-3 overflow-y-auto overscroll-contain pt-2" role="region" aria-label="Franchise model comparison" tabIndex={0}>
            <div className="rounded-lg border border-[#12D363]/30 bg-[#0C1A14] p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-luxia text-lg text-[#FAFAFA]">FOCO</h4>
                <span className="rounded-full bg-[#12D363] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
                  Primary Model
                </span>
              </div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#DFAC2A]">
                Franchise Owned · Company Operated
              </p>
              <p className="text-xs leading-relaxed text-[#FAFAFA]/85">
                You own the outlet and invest the capital, while the brand manages staffing,
                day-to-day operations, quality standards, and marketing end to end.
              </p>
            </div>

            <div className="rounded-lg border border-dashed border-[#DFAC2A]/40 bg-[#0C1A14] p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-luxia text-lg text-[#FAFAFA]">FOFO</h4>
                <span className="rounded-full border border-[#DFAC2A]/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#DFAC2A]">
                  Details on Request
                </span>
              </div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#DFAC2A]">
                Franchise Owned · Franchise Operated
              </p>
              <p className="text-xs leading-relaxed text-[#FAFAFA]/85">
                You own and directly operate the outlet under the brand&apos;s systems and
                guidelines. Specific FOFO commercial terms are shared on request by our team.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModelInfoOpen(false)}
              className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#81988C] hover:text-[#FAFAFA]"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                setModelInfoOpen(false);
                setLeadModal({
                  open: true,
                  interest: "FOFO",
                  ctaSource: "fofo_card",
                });
              }}
              className="rounded-lg bg-[#DFAC2A] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-black hover:bg-[#DFAC2A]/90"
            >
              Request FOFO Details
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <FranchiseInquiryModal
        open={leadModal.open}
        onOpenChange={(open) => setLeadModal((prev) => ({ ...prev, open }))}
        franchiseName={title}
        propertyId={franchise.propertyId}
        interest={leadModal.interest}
        ctaSource={leadModal.ctaSource}
        contactEmail={page?.contactEmail}
        contactWhatsapp={page?.contactWhatsapp}
        contactPhone={page?.contactPhone}
        ctaLabel={page?.contactCtaLabel || "Know more details"}
      />
      <Footer />
    </div>
  );
};

export default FranchiseDetail;
