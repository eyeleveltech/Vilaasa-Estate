import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cdn } from "@/lib/cdn";

export interface PeekGalleryPhoto {
  id?: string;
  url: string;
  caption?: string;
}

interface FranchisePeekGalleryProps {
  photos: PeekGalleryPhoto[];
  label?: string;
  fallbackAlt: string;
  onSelectPhoto: (index: number) => void;
}

export const FranchisePeekGallery: React.FC<FranchisePeekGalleryProps> = ({
  photos,
  label,
  fallbackAlt,
  onSelectPhoto,
}) => {
  const [api, setApi] = useState<CarouselApi>();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== "undefined" ? document.visibilityState === "hidden" : false,
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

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
    if (!api) return;
    const handleSelect = () => setActiveIdx(api.selectedScrollSnap());
    handleSelect();
    api.on("select", handleSelect);
    api.on("reInit", handleSelect);
    return () => {
      api.off("select", handleSelect);
      api.off("reInit", handleSelect);
    };
  }, [api]);

  // Autoplay 5s, paused on hover, when tab is hidden, or if reduced motion is preferred
  useEffect(() => {
    if (
      !api ||
      photos.length <= 1 ||
      isHovered ||
      isTabHidden ||
      prefersReducedMotion
    ) {
      return;
    }
    const id = window.setInterval(() => {
      api.scrollNext();
    }, 5000);
    return () => window.clearInterval(id);
  }, [api, photos.length, isHovered, isTabHidden, prefersReducedMotion]);

  if (photos.length === 0) return null;

  const trimmedLabel = label?.trim();

  return (
    <section
      id="franchise-peek-gallery"
      aria-label={trimmedLabel || "Gallery"}
      className="space-y-4"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          {trimmedLabel && (
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFAC2A]">
              {trimmedLabel}
            </p>
          )}
        </div>

        {photos.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => api?.scrollPrev()}
              aria-label="Previous slide"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0B130F] text-[#FAFAFA] transition-colors hover:border-[#DFAC2A]/60 hover:text-[#DFAC2A]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => api?.scrollNext()}
              aria-label="Next slide"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0B130F] text-[#FAFAFA] transition-colors hover:border-[#DFAC2A]/60 hover:text-[#DFAC2A]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <Carousel
        setApi={setApi}
        opts={{
          align: "start",
          loop: photos.length > 1,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-3 md:-ml-4">
          {photos.map((photo, idx) => {
            const isActive = idx === activeIdx;
            const altText = photo.caption?.trim() || fallbackAlt;
            const src800 = cdn(photo.url, 800);
            const src1600 = cdn(photo.url, 1600);
            const src2400 = cdn(photo.url, 2400);
            const isCloudinary = src1600 !== photo.url;

            return (
              <CarouselItem
                key={photo.id || idx}
                className="pl-3 md:pl-4 basis-[86%] sm:basis-[80%] md:basis-[46%] lg:basis-[45%]"
              >
                <button
                  type="button"
                  onClick={() => onSelectPhoto(idx)}
                  aria-label={`View photo ${idx + 1}: ${altText}`}
                  className={`group relative block w-full aspect-[16/10] overflow-hidden rounded-2xl border bg-[#0B130F] text-left transition-all duration-300 ${
                    isActive
                      ? "border-[#DFAC2A]/45 opacity-100 shadow-2xl shadow-black/50"
                      : "border-white/10 opacity-75 hover:opacity-100 hover:border-[#DFAC2A]/35"
                  }`}
                >
                  <img
                    src={src1600}
                    srcSet={
                      isCloudinary
                        ? `${src800} 800w, ${src1600} 1600w, ${src2400} 2400w`
                        : undefined
                    }
                    sizes="(max-width: 768px) 86vw, 46vw"
                    loading={idx === 0 ? "eager" : "lazy"}
                    alt={altText}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  {photo.caption?.trim() && (
                    <span className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 truncate text-xs font-medium text-[#FAFAFA]/90 drop-shadow">
                      {photo.caption}
                    </span>
                  )}
                </button>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>

      {photos.length > 1 && (
        <div
          className="flex items-center justify-center gap-1.5 pt-1"
          role="tablist"
          aria-label="Gallery slides"
        >
          {photos.map((_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={idx === activeIdx}
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => api?.scrollTo(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === activeIdx
                  ? "w-6 bg-[#DFAC2A]"
                  : "w-1.5 bg-white/30 hover:bg-white/55"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default FranchisePeekGallery;
