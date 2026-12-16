import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CDN_ASSETS } from "@/config/cdnAssets";
import {
  useFranchiseList,
  type FranchiseListItem,
} from "@/hooks/useNewFranchise";

const CardSlideshow = ({
  images,
  alt,
  isComingSoon,
  verticalLabel,
}: {
  images: string[];
  alt: string;
  isComingSoon: boolean;
  verticalLabel?: string;
}) => {
  const validImages = images.filter(Boolean);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (validImages.length <= 1) return;
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % validImages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [validImages.length]);

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0a140f]">
      {validImages.map((src, i) => (
        <img
          key={`${src}-${i}`}
          src={src}
          alt={alt}
          loading={i === 0 ? "eager" : "lazy"}
          className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ${
            i === idx ? "opacity-100 scale-100" : "opacity-0 scale-105"
          } ${isComingSoon ? "grayscale-[45%] brightness-75" : "group-hover:scale-105"}`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-[#07110c] via-black/25 to-transparent" />

      {/* Top Badges */}
      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10">
        {verticalLabel && (
          <span className="rounded-full border border-gold/40 bg-black/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-gold backdrop-blur-sm">
            {verticalLabel}
          </span>
        )}
        {isComingSoon && (
          <span className="ml-auto rounded-full border border-amber-400/50 bg-amber-500/20 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300 backdrop-blur-sm">
            Coming Soon
          </span>
        )}
      </div>

      {/* Slideshow Dots */}
      {validImages.length > 1 && (
        <div className="absolute bottom-3 right-3.5 z-10 flex items-center gap-1.5">
          {validImages.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === idx ? "w-5 bg-gold" : "w-1.5 bg-white/40"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const FranchiseHubCard = ({ item }: { item: FranchiseListItem }) => {
  const waDigits = item.contactWhatsapp
    ? item.contactWhatsapp.replace(/\D/g, "")
    : "";
  const waHref = waDigits
    ? `https://wa.me/${waDigits.length === 10 ? `91${waDigits}` : waDigits}?text=${encodeURIComponent(
        `Hello Vilaasa Estates, please keep me informed about ${item.name}.`,
      )}`
    : "";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-[#08120d] shadow-xl shadow-black/30 transition-all duration-300 hover:border-gold/50">
      <CardSlideshow
        images={item.slideshowImages}
        alt={item.name}
        isComingSoon={item.isComingSoon}
        verticalLabel={item.verticalLabel}
      />

      <div className="flex flex-1 flex-col p-6 space-y-5">
        {/* Title & Location */}
        <div className="space-y-1.5">
          <h3 className="font-luxia text-2xl font-light uppercase tracking-tight text-foreground group-hover:text-gold transition-colors">
            {item.name}
          </h3>
          {item.location && (
            <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 text-gold shrink-0 mt-0.5" />
              <span>{item.location}</span>
            </p>
          )}
        </div>

        {item.isComingSoon ? (
          <div className="flex flex-1 flex-col justify-between gap-5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              {item.tagline ||
                "Details for this vertical are currently being finalized. Connect with our advisory desk to register early interest."}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2 border-t border-border/50">
              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-emerald-300 transition-colors hover:bg-emerald-500/20"
                >
                  <MessageCircle className="h-4 w-4" />
                  Register Early Interest
                </a>
              ) : (
                <Link
                  to="/contact"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-gold transition-colors hover:bg-gold/20"
                >
                  Register Early Interest
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Attraction Hooks (e.g. High Returns, Minimum Payout Protection, 24% p.a.) */}
            {item.attractionHooks.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {item.attractionHooks.slice(0, 3).map((hook, idx) => (
                  <div
                    key={hook.id || idx}
                    className="rounded-lg border border-primary/25 bg-primary/5 px-2.5 py-2 text-center"
                  >
                    {hook.highlight && (
                      <p className="text-xs font-bold text-primary leading-tight">
                        {hook.highlight}
                      </p>
                    )}
                    <p className="text-[11px] text-foreground/85 leading-tight mt-0.5">
                      {hook.title}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Feature Bullets */}
            {item.features.length > 0 && (
              <ul className="space-y-2 text-xs text-foreground/85">
                {item.features.slice(0, 4).map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Commercial Metrics (INR Locked — Never Auto-Converted to AED) */}
            <div className="mt-auto space-y-3 border-t border-border/60 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    Investment
                  </span>
                  <span className="mt-0.5 block font-luxia text-xl font-medium text-gold">
                    {item.investment || "On Request"}
                  </span>
                </div>
                {item.expectedROI && (
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                      Returns
                    </span>
                    <span className="mt-0.5 block text-xs font-semibold leading-snug text-primary">
                      {item.expectedROI}
                    </span>
                  </div>
                )}
              </div>

              {/* ROI Period Line (explicitly placed between Returns and View Details) */}
              {item.roiPeriodLabel && (
                <div className="flex items-center gap-2 rounded-lg border border-gold/25 bg-gold/5 px-3 py-2 text-xs font-semibold text-gold">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.roiPeriodLabel}</span>
                </div>
              )}

              {/* Direct View Details CTA — ZERO OTP */}
              <Link
                to={`/franchise/${item.id}`}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-gold px-5 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-gold-foreground transition-all hover:bg-gold/90"
              >
                <span>View Details</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </>
        )}
      </div>
    </article>
  );
};

const DomesticFranchise = () => {
  const [activeVertical, setActiveVertical] = useState<string | null>(null);
  const { data: franchises = [], isLoading, isError } = useFranchiseList();

  const verticals = useMemo(() => {
    return Array.from(
      new Set(franchises.map((f) => f.verticalLabel).filter(Boolean) as string[]),
    );
  }, [franchises]);

  const filtered = useMemo(() => {
    if (!activeVertical) return franchises;
    return franchises.filter((f) => f.verticalLabel === activeVertical);
  }, [franchises, activeVertical]);

  // Group franchises by brandGroup (preserving order) while standalone entries sit cleanly together
  const groupedSections = useMemo(() => {
    const groups = new Map<
      string,
      {
        key: string;
        brandGroup: string | null;
        logo?: string;
        intro?: string;
        items: FranchiseListItem[];
      }
    >();

    for (const item of filtered) {
      const groupName = item.brandGroup?.trim() || "";
      const key = groupName ? `group:${groupName.toLowerCase()}` : "__standalone__";
      const existing = groups.get(key);
      if (existing) {
        existing.items.push(item);
        if (!existing.logo && item.brandGroupLogo) existing.logo = item.brandGroupLogo;
        if (!existing.intro && item.brandGroupIntro) existing.intro = item.brandGroupIntro;
      } else {
        groups.set(key, {
          key,
          brandGroup: groupName || null,
          logo: item.brandGroupLogo,
          intro: item.brandGroupIntro,
          items: [item],
        });
      }
    }

    // Active cards before Coming Soon within each group
    return Array.from(groups.values()).map((g) => ({
      ...g,
      items: [...g.items].sort((a, b) => Number(a.isComingSoon) - Number(b.isComingSoon)),
    }));
  }, [filtered]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-sm uppercase tracking-[0.2em] text-muted-foreground animate-pulse">
          Loading Franchise Opportunities...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4 text-center">
          <p className="text-base text-destructive">
            Unable to load franchise opportunities right now. Please refresh and try again.
          </p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <SEO
        title="Franchise Opportunities | Vilaasa Estates"
        description="Explore curated franchise investment opportunities with structured monthly payouts, transparent investment tiers, and end-to-end operational management."
        canonical="https://www.vilaasaestates.com/domestic/franchise"
      />
      <Navbar />

      {/* Compact Editorial Hero */}
      <header className="relative flex min-h-[46vh] w-full flex-col items-center justify-center overflow-hidden pt-28 pb-14 md:min-h-[50vh]">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/70 to-background z-10" />
          <div
            className="h-full w-full bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${CDN_ASSETS.franchise.wellnessKerala})`,
            }}
          />
        </div>

        <div className="relative z-20 mx-auto max-w-4xl px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="flex flex-col items-center gap-3.5"
          >
            <span className="inline-flex items-center gap-2 text-gold uppercase tracking-[0.26em] text-[11px] font-bold">
              <Sparkles className="h-3.5 w-3.5" />
              Vilaasa Franchise Desk
            </span>

            <h1 className="font-luxia text-4xl font-light leading-[1.08] tracking-[-0.02em] text-foreground sm:text-5xl md:text-6xl">
              Franchise <span className="font-serif italic text-gold">Opportunities</span>
            </h1>

            <p className="max-w-2xl text-sm font-light leading-relaxed text-foreground/80 sm:text-base">
              High-return, professionally operated business opportunities with transparent
              investment structures and direct access to full details.
            </p>

            {/* Quick Attraction Strip */}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              {[
                "High Returns",
                "Minimum Payout Protection",
                "Your Returns Are Protected",
                "As High As 24% Per Annum",
              ].map((hook) => (
                <span
                  key={hook}
                  className="rounded-full border border-primary/35 bg-primary/10 px-3.5 py-1 text-[11px] font-semibold text-primary backdrop-blur-sm"
                >
                  {hook}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </header>

      {/* Vertical Filter Bar (Only displays when 2+ verticals exist) */}
      {verticals.length > 1 && (
        <section className="border-y border-border/60 bg-card/40 px-4 py-5">
          <div className="mx-auto max-w-[1320px] flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground mr-2">
              Verticals:
            </span>
            <button
              type="button"
              onClick={() => setActiveVertical(null)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                activeVertical === null
                  ? "bg-gold text-gold-foreground"
                  : "border border-border text-muted-foreground hover:border-gold/50 hover:text-foreground"
              }`}
            >
              All Opportunities ({franchises.length})
            </button>
            {verticals.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setActiveVertical(activeVertical === v ? null : v)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  activeVertical === v
                    ? "bg-gold text-gold-foreground"
                    : "border border-border text-muted-foreground hover:border-gold/50 hover:text-foreground"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Main Franchise Groups & Vertical Cards */}
      <main className="mx-auto max-w-[1320px] px-4 md:px-8 py-14 md:py-20 space-y-16">
        {groupedSections.length === 0 ? (
          <div className="rounded-2xl border border-border/70 bg-card/50 py-16 px-6 text-center space-y-3">
            <p className="text-lg font-light text-foreground">
              No franchise opportunities published yet.
            </p>
            <p className="text-xs text-muted-foreground">
              Add or publish franchise verticals from the Vilaasa Admin Panel.
            </p>
          </div>
        ) : (
          groupedSections.map((group) => (
            <section key={group.key} className="space-y-8">
              {/* Brand Group Header (Left Intro + Right Brand Logo — matches whiteboard sketch) */}
              {group.brandGroup && (
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 rounded-2xl border border-gold/25 bg-gradient-to-r from-[#0a1610] via-[#09130e] to-[#0b1510] p-6 sm:p-8">
                  <div className="space-y-2 max-w-3xl">
                    <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
                      Brand Portfolio
                    </span>
                    <h2 className="font-luxia text-2xl sm:text-3xl font-light text-foreground">
                      {group.brandGroup}
                    </h2>
                    {group.intro && (
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {group.intro}
                      </p>
                    )}
                  </div>
                  {group.logo && (
                    <div className="shrink-0 flex items-center justify-center rounded-xl border border-gold/25 bg-black/50 px-5 py-3.5">
                      <img
                        src={group.logo}
                        alt={`${group.brandGroup} Logo`}
                        className="h-12 sm:h-14 w-auto max-w-[180px] object-contain"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Separate Vertical Cards Grid */}
              <div
                className={`grid gap-7 ${
                  group.items.length === 1
                    ? "grid-cols-1 max-w-2xl"
                    : group.items.length === 2
                    ? "grid-cols-1 lg:grid-cols-2"
                    : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                }`}
              >
                {group.items.map((item) => (
                  <FranchiseHubCard key={item.propertyId} item={item} />
                ))}
              </div>
            </section>
          ))
        )}
      </main>

      <Footer />
    </div>
  );
};

export default DomesticFranchise;
