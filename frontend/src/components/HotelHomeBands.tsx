import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { HOTEL_MGMT_IMAGES, hotelBrandPartners } from "@/data/hotelManagementData";

const homeMarqueeBrands = hotelBrandPartners.slice(0, 15);

const njMacsonItems = [
  {
    icon: "public",
    title: "Global Presence",
    description: "Presence in India, Brunei & UAE.",
  },
  {
    icon: "spa",
    title: "Carlton, UK",
    description: "Strategic alliance with Carlton, UK.",
  },
  {
    icon: "sports_tennis",
    title: "S for Sports",
    description: "Managing Bengaluru Jawans in the World Pickleball League.",
  },
  {
    icon: "account_balance",
    title: "Alternative Investments",
    description: "Private equity, VC & hedge fund access.",
  },
];

// ============================================================================
// HOME BAND 4 — Hotel Management Teaser (Mirrored Split: Image Left, Text Right)
// ============================================================================
export const HotelManagementTeaserSection = () => {
  return (
    <section className="py-20 md:py-28 px-4 md:px-8 xl:px-12 bg-[#0B130F] border-b border-border/60 relative overflow-hidden">
      <div className="absolute -bottom-24 left-0 w-[460px] h-[460px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center relative z-10">
        {/* Left Column: Hotel Lobby Visual */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6"
        >
          <div className="rounded-2xl overflow-hidden border border-white/15 aspect-[16/10] shadow-2xl">
            <img
              src={HOTEL_MGMT_IMAGES.heroLobby}
              alt="Vilaasa Hotel Management luxury hotel lobby"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        </motion.div>

        {/* Right Column: Narrative, 4 Mini-Pillars & CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="flex items-center gap-2.5 text-primary text-[11px] font-bold uppercase tracking-[0.25em]">
            <span className="h-px w-5 bg-current" />
            <span>Hotel Management</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light text-foreground leading-[1.15]">
            Maximising Efficiency.{" "}
            <span className="font-serif italic text-primary block mt-1">
              Elevating Experiences. Driving Profits.
            </span>
          </h2>

          <p className="text-sm sm:text-base text-[#81988C] leading-relaxed">
            Vilaasa Hotel Management takes full operational and strategic control of the property
            to maximise efficiency, guest satisfaction, and profitability on behalf of the owner.
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {["Efficiency", "Guest Satisfaction", "Profitability", "Owner Partnership"].map(
              (pillar) => (
                <span
                  key={pillar}
                  className="px-3.5 py-1.5 text-[11px] font-semibold tracking-wider rounded-full bg-primary/10 text-foreground/90 border border-primary/25"
                >
                  {pillar}
                </span>
              ),
            )}
          </div>

          <div className="pt-2">
            <Button
              asChild
              className="gap-2 h-auto min-h-[44px] w-full sm:w-auto whitespace-normal text-center px-6 py-4 text-xs uppercase tracking-widest font-semibold"
            >
              <Link to="/hotel-management">
                <span>Explore Hotel Management</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// ============================================================================
// HOME BAND 5 — Brand Partners Marquee (Single Row, Auto-Scroll, 15 Brands)
// ============================================================================
export const HotelBrandMarqueeSection = () => {
  return (
    <section className="py-14 md:py-16 bg-[#070D0A] border-b border-border/60 overflow-hidden">
      <p className="text-center text-[11px] font-bold uppercase tracking-[0.22em] text-[#81988C] mb-7 px-4">
        <strong className="text-primary">We Can Arrange Partnerships</strong> With Reputed Hotel Brands
      </p>

      <Link
        to="/hotel-management#H8"
        aria-label="View all 20 hotel brand partnerships"
        className="block relative overflow-hidden w-full group"
        style={{
          maskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
          WebkitMaskImage:
            "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
        }}
      >
        <div className="vilaasa-marquee-track flex gap-4 w-max">
          {[...homeMarqueeBrands, ...homeMarqueeBrands].map((brand, idx) => (
            <div
              key={`${brand.name}-${idx}`}
              aria-hidden={idx >= homeMarqueeBrands.length}
              title={brand.name}
              className="shrink-0 min-w-[200px] h-[86px] px-5 py-4 rounded-xl bg-[#0C1A14] border border-white/10 hover:border-primary/45 flex flex-col items-center justify-center text-center transition-colors"
            >
              {brand.logoSvg ? (
                <img
                  src={brand.logoSvg}
                  alt={idx >= homeMarqueeBrands.length ? "" : brand.name}
                  loading="lazy"
                  decoding="async"
                  className="max-h-10 max-w-[152px] w-auto object-contain brightness-0 invert opacity-75 hover:opacity-100 transition-opacity"
                />
              ) : (
                <>
                  <span
                    className={`text-[#FAFAFA]/60 hover:text-primary transition-colors ${
                      brand.sansStyle
                        ? "font-sans font-extrabold tracking-[0.11em] text-xs uppercase"
                        : "font-serif font-semibold tracking-[0.06em] text-sm"
                    }`}
                  >
                    {brand.displayMain}
                  </span>
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#81988C] mt-0.5">
                    {brand.displaySub}
                  </span>
                </>
              )}
            </div>
          ))}
        </div>
      </Link>
    </section>
  );
};

// ============================================================================
// HOME BAND 6 — Backed by NJ Macson (4-Item Emerald Icon Strip Above Partner)
// ============================================================================
export const BackedByNjMacsonSection = () => {
  return (
    <section className="py-12 md:py-16 px-4 md:px-8 xl:px-12 bg-[#0B130F] border-b border-border/60">
      <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <div className="flex items-center gap-2.5 text-primary text-[11px] font-bold uppercase tracking-[0.22em] mb-1.5">
              <span className="h-px w-5 bg-current" />
              <span>Part of NJ Macson &amp; Associates</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-light text-foreground">
              Backed by <span className="font-serif italic text-primary">NJ Macson</span>
            </h2>
          </div>

          <Link
            to="/about"
            className="inline-flex items-center gap-1.5 min-h-[40px] py-2 lg:min-h-0 lg:py-0 text-xs font-bold uppercase tracking-[0.15em] text-primary hover:opacity-80 transition-opacity"
          >
            <span>About Us</span>
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {njMacsonItems.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3.5 p-4 rounded-xl bg-white/[0.02] border border-white/10 hover:border-primary/35 transition-colors"
            >
              <span className="material-symbols-outlined text-primary text-2xl shrink-0 mt-0.5">
                {item.icon}
              </span>
              <div>
                <h3 className="text-sm font-bold text-foreground mb-1">{item.title}</h3>
                <p className="text-xs text-[#81988C] leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
