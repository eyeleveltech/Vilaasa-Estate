import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { Button } from "@/components/ui/button";
import {
  ABOUT_IMAGES,
  coreExpertiseList,
  globalAllianceCards,
  approachItems,
  founderCareerHighlights,
  founderValues,
  leadershipTeam,
} from "@/data/aboutData";

const About = () => {
  return (
    <div className="overflow-x-hidden bg-[#070D0A] text-[#FAFAFA] antialiased selection:bg-primary/20 selection:text-primary">
      <SEO
        title="About Vilaasa Estates | Backed by NJ Macson & Associates"
        description="Vilaasa Estates is part of NJ Macson & Associates — combining family office advisory, wealth management, luxury real estate, and hotel management leadership."
        canonical="https://www.vilaasaestates.com/about"
      />

      <Navbar />

      <main className="pt-20 md:pt-24">
        {/* ================================================================ */}
        {/* A1 · HERO (S1)                                                   */}
        {/* ================================================================ */}
        <section
          id="A1"
          className="relative px-4 md:px-8 xl:px-12 py-20 md:py-28 border-b border-border/40 overflow-hidden min-h-[80vh] flex items-center"
        >
          <div className="absolute inset-0 z-0 overflow-hidden">
            <img
              src={ABOUT_IMAGES.heroSkyline}
              alt="Waterfront skyline representing Vilaasa Estates and NJ Macson"
              className="w-full h-full object-cover object-center scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070D0A] via-[#070D0A]/85 to-[#070D0A]/40 z-10" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070D0A] via-transparent to-black/70 z-10" />
            <div className="absolute top-1/3 left-1/4 w-[540px] h-[300px] bg-primary/15 blur-[150px] pointer-events-none rounded-full z-10" />
          </div>

          <div className="w-full max-w-[1440px] 2xl:max-w-[1536px] mx-auto relative z-20">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="max-w-3xl space-y-6"
            >
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                <span className="uppercase tracking-[0.2em] text-[11px] font-bold">
                  About Us
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-light tracking-[-0.02em] leading-[1.08] text-foreground font-luxia">
                Building Wealth.
                <span className="font-serif italic text-primary block mt-1.5">
                  Protecting Legacy. Creating Impact.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#81988C] leading-relaxed font-normal max-w-2xl">
                Vilaasa Estates is part of NJ Macson &amp; Associates.
              </p>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
                <Button
                  asChild
                  size="lg"
                  className="gap-2.5 h-auto min-h-[44px] w-full sm:w-auto whitespace-normal text-center px-6 sm:px-7 py-3.5 sm:py-4 text-xs uppercase tracking-widest font-semibold shadow-lg shadow-primary/15"
                >
                  <a href="#A6">
                    <span className="material-symbols-outlined text-lg shrink-0">groups</span>
                    <span>Meet Our Leadership</span>
                  </a>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="gap-2 h-auto min-h-[44px] w-full sm:w-auto whitespace-normal text-center px-6 sm:px-7 py-3.5 sm:py-4 text-xs uppercase tracking-widest font-semibold border-border/80 hover:border-primary/50 bg-[#070D0A]/55 backdrop-blur-sm"
                >
                  <Link to="/contact">
                    <span className="material-symbols-outlined text-base shrink-0">mail</span>
                    <span>Contact</span>
                  </Link>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* A2 · OUR PARENT COMPANY (S1)                                     */}
        {/* ================================================================ */}
        <section id="A2" className="px-4 md:px-8 xl:px-12 py-20 md:py-28 bg-[#0B130F] border-b border-border/40">
          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="space-y-5">
              {/* Small monochrome NJ Macson mark (per Brief p.07) */}
              <div
                aria-label="NJ Macson & Associates"
                className="inline-flex items-center gap-3 px-3.5 py-2 rounded-md border border-white/15 bg-white/[0.03]"
              >
                <span className="font-sans font-extrabold text-xs tracking-[0.24em] text-foreground">
                  NJ MACSON
                </span>
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#81988C] pl-3 border-l border-white/15">
                  &amp; Associates
                </span>
              </div>

              <div className="flex items-center gap-2.5 text-primary text-xs font-bold uppercase tracking-[0.2em]">
                <span className="h-px w-5 bg-current" />
                <span>Our Parent Company</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light text-foreground leading-tight">
                NJ Macson &amp; Associates,{" "}
                <span className="font-serif italic text-primary">
                  parent company of Vilaasa Estates
                </span>
              </h2>

              <p className="text-sm sm:text-base text-[#81988C] leading-relaxed">
                NJ Macson is dedicated to providing personalised blueprints to meet the complex
                and evolving needs of our clients.
              </p>

              <p className="text-sm sm:text-base text-[#81988C] leading-relaxed">
                With expertise spanning{" "}
                <span className="text-primary font-semibold">
                  auditing, legal consulting, family office management, wealth management,
                  property management, and real estate
                </span>
                , we cater to businesses, individuals, and ultra-high-net-worth families seeking
                strategic and personalised support.
              </p>

              <div className="border-l-2 border-[#DFAC2A] bg-[#DFAC2A]/5 rounded-r-xl px-5 py-3.5 mt-4">
                <p className="font-serif italic text-lg text-[#DFAC2A]">
                  “Put your financial trust in us.”
                </p>
              </div>
            </div>

            <div className="relative flex items-center justify-center px-6 py-8 sm:px-10 sm:py-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(77,185,96,0.12)_0%,transparent_70%)]"
              />
              <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10 lg:gap-12 w-full">
                <img
                  src={ABOUT_IMAGES.njMacsonLogo}
                  alt="NJ Macson & Associates — Put Your Financial Trust In Us"
                  loading="lazy"
                  decoding="async"
                  className="h-11 sm:h-14 xl:h-16 w-auto max-w-[240px] sm:max-w-[280px] object-contain"
                />
                <span
                  aria-hidden="true"
                  className="w-16 h-px sm:w-px sm:h-20 bg-white/15 shrink-0"
                />
                <img
                  src={ABOUT_IMAGES.vilaasaEmblem}
                  alt="Vilaasa Estates Emblem"
                  loading="lazy"
                  decoding="async"
                  className="h-24 sm:h-28 xl:h-32 w-auto object-contain"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* A3 · CORE EXPERTISE (6-Col Desktop, 3x2 Tablet · S1)             */}
        {/* ================================================================ */}
        <section id="A3" className="px-4 md:px-8 xl:px-12 py-20 md:py-28 bg-[#070D0A] border-b border-border/40">
          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <div className="inline-flex items-center gap-2.5 text-primary text-xs font-bold uppercase tracking-[0.2em] mb-2">
                <span className="h-px w-5 bg-current" />
                <span>Core Expertise</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light text-foreground">
                Six Integrated{" "}
                <span className="font-serif italic text-primary">Advisory Disciplines</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
              {coreExpertiseList.map((item) => (
                <article
                  key={item.title}
                  className="p-5 rounded-lg bg-[#0C1A14] border border-white/10 hover:border-primary/40 transition-all hover:-translate-y-0.5 flex flex-col gap-3"
                >
                  <span className="material-symbols-outlined text-primary text-2xl">
                    {item.icon}
                  </span>
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-foreground leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#81988C] leading-relaxed">{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* A4 · GLOBAL PRESENCE & ALLIANCES (3 Image Cards · S1)            */}
        {/* ================================================================ */}
        <section id="A4" className="px-4 md:px-8 xl:px-12 py-20 md:py-28 bg-[#0B130F] border-b border-border/40">
          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <div className="flex items-center gap-2.5 text-primary text-xs font-bold uppercase tracking-[0.2em] mb-2">
                  <span className="h-px w-5 bg-current" />
                  <span>Global Presence &amp; Alliances</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-light text-foreground">
                  Cross-Border Reach.{" "}
                  <span className="font-serif italic text-primary">Strategic Alliances.</span>
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#81988C] max-w-md leading-relaxed">
                We provide access to private equity, venture capital, and hedge funds, alongside
                tangible assets like real estate and commodities.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {globalAllianceCards.map((card) => (
                <article
                  key={card.title}
                  className="rounded-lg bg-[#0C1A14] border border-white/10 hover:border-primary/40 overflow-hidden transition-all hover:-translate-y-1 group flex flex-col"
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-foreground mb-2">{card.title}</h3>
                    <p className="text-xs sm:text-sm text-[#81988C] leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* A5 · OUR APPROACH (Thin 4-Item Icon Strip on #0B130F · S1)       */}
        {/* ================================================================ */}
        <section id="A5" className="px-4 md:px-8 xl:px-12 py-12 md:py-16 bg-[#0B130F] border-b border-border/40">
          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto">
            <div className="flex items-center gap-2.5 text-primary text-xs font-bold uppercase tracking-[0.2em] mb-6">
              <span className="h-px w-5 bg-current" />
              <span>Our Approach</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {approachItems.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 p-4 rounded-lg bg-white/[0.02] border border-white/10"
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

        {/* ================================================================ */}
        {/* A6 · FOUNDER & CEO (Muhammad Jameel · S2)                        */}
        {/* ================================================================ */}
        <section id="A6" className="px-4 md:px-8 xl:px-12 py-20 md:py-28 bg-[#070D0A] border-b border-border/40">
          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto">
            <div className="rounded-lg bg-[#0C1A14] border border-white/10 p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Portrait Pedestal Column (top on mobile, right side on desktop per Slide 2) */}
              <div className="lg:col-span-4 lg:order-2 flex flex-col items-center">
                <div className="w-full max-w-[300px] rounded-lg overflow-hidden border border-[#DFAC2A]/40 bg-[#070D0A] shadow-2xl">
                  <div className="aspect-[8/9] overflow-hidden bg-[#070D0A]">
                    <img
                      src={ABOUT_IMAGES.founderPortrait}
                      alt="Muhammad Jameel — Founder & CEO of NJ Macson and Vilaasa Estates"
                      className="w-full h-full object-cover object-top scale-[1.04]"
                    />
                  </div>
                  <div className="px-5 py-4 border-t border-white/10 bg-[#0B130F] text-center">
                    <p className="font-luxia text-xl text-foreground">Muhammad Jameel</p>
                    <p className="text-[11px] text-[#DFAC2A] uppercase tracking-[0.16em] font-semibold mt-0.5">
                      Founder &amp; CEO
                    </p>
                    <p className="text-[11px] text-[#81988C] mt-1">
                      NJ Macson &amp; Vilaasa Estates
                    </p>
                  </div>
                </div>

                <div className="w-full max-w-[300px] grid grid-cols-2 gap-3 mt-4">
                  <div className="rounded-lg bg-[#070D0A]/80 border border-white/10 p-3.5 text-center">
                    <p className="text-xs font-bold text-[#DFAC2A]">NJ Macson</p>
                    <p className="text-[11px] text-[#81988C] mt-0.5 leading-snug">
                      Family Office Platform
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#070D0A]/80 border border-white/10 p-3.5 text-center">
                    <p className="text-xs font-bold text-primary">HNI &amp; UHNI</p>
                    <p className="text-[11px] text-[#81988C] mt-0.5 leading-snug">
                      Bespoke Advisory
                    </p>
                  </div>
                </div>
              </div>

              {/* Bio & Career Highlights Column */}
              <div className="lg:col-span-8 lg:order-1 space-y-5">
                <div>
                  <span className="text-[#DFAC2A] uppercase tracking-[0.22em] text-xs font-bold block mb-1.5">
                    Founder &amp; CEO
                  </span>
                  <h2 className="font-luxia text-3xl sm:text-4xl lg:text-5xl font-light text-foreground leading-tight">
                    Muhammad Jameel
                  </h2>
                </div>

                <p className="text-sm sm:text-base text-[#81988C] leading-relaxed">
                  Founder of NJ Macson and Vilaasa Estates with expertise in investment banking,
                  wealth management, and alternative investments. With a strong understanding of the
                  unique requirements of High-Net-Worth and Ultra High-Net-Worth Individuals, he has
                  built NJ Macson around a highly personalised and relationship-driven approach.
                </p>

                <div className="space-y-3.5 pt-2">
                  {founderCareerHighlights.map((item) => (
                    <div
                      key={item.title}
                      className="p-5 rounded-lg bg-[#070D0A]/75 border border-white/10 hover:border-primary/35 transition-colors flex items-start gap-4"
                    >
                      <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5">
                        <span className="material-symbols-outlined text-xl">{item.icon}</span>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-foreground mb-1">{item.title}</h3>
                        <p className="text-xs sm:text-sm text-[#81988C] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* A7 · WHAT WE STAND FOR (5 Values Strip Directly Under Founder)   */}
        {/* ================================================================ */}
        <section id="A7" className="px-4 md:px-8 xl:px-12 py-12 md:py-16 bg-[#0B130F] border-b border-border/40">
          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto">
            <span className="text-[#DFAC2A] uppercase tracking-[0.2em] text-xs font-bold block mb-6">
              What We Stand For
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {founderValues.map((val) => (
                <div
                  key={val.title}
                  className="flex items-start gap-3 p-4 rounded-lg bg-white/[0.02] border border-white/10"
                >
                  <span className="material-symbols-outlined text-primary text-2xl shrink-0 mt-0.5">
                    {val.icon}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-foreground mb-1">{val.title}</h3>
                    <p className="text-xs text-[#81988C] leading-relaxed">{val.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* A8 · LEADERSHIP TEAM: GROUP GM (Extensible · S3)                 */}
        {/* ================================================================ */}
        <section id="A8" className="px-4 md:px-8 xl:px-12 py-20 md:py-28 bg-[#070D0A] border-b border-border/40">
          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <div className="flex items-center gap-2.5 text-primary text-xs font-bold uppercase tracking-[0.2em] mb-2">
                  <span className="h-px w-5 bg-current" />
                  <span>Leadership</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-light text-foreground">
                  Executive <span className="font-serif italic text-primary">Leadership Team</span>
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#81988C] max-w-md leading-relaxed">
                Seasoned sector specialists leading hospitality, real estate, and wealth
                stewardship mandates.
              </p>
            </div>

            <div className="space-y-6">
              {leadershipTeam.map((leader) => (
                <article
                  key={leader.name}
                  className="rounded-lg bg-[#0C1A14] border border-white/10 p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                >
                  <div className="lg:col-span-3 flex justify-center">
                    <img
                      src={leader.portrait}
                      alt={`${leader.name} — ${leader.role}`}
                      className="w-full max-w-[240px] aspect-square object-cover object-top rounded-lg border border-[#DFAC2A]/40 shadow-xl"
                    />
                  </div>

                  <div className="lg:col-span-9">
                    <span className="text-[#DFAC2A] uppercase tracking-[0.2em] text-[11px] font-bold block mb-1">
                      {leader.role}
                    </span>
                    <h3 className="font-luxia text-3xl font-light text-foreground">
                      {leader.name}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 mt-5">
                      {leader.stats.map((stat) => (
                        <div
                          key={stat.value}
                          className="rounded-lg bg-[#070D0A]/75 border border-white/10 p-4"
                        >
                          <p className="text-sm font-bold text-[#DFAC2A] mb-1">{stat.value}</p>
                          <p className="text-xs text-[#81988C] leading-snug">{stat.label}</p>
                        </div>
                      ))}
                    </div>

                    {leader.ctaLabel && leader.ctaHref && (
                      <div className="mt-6">
                        <Button
                          asChild
                          size="lg"
                          className="gap-2 h-auto min-h-[44px] w-full sm:w-auto whitespace-normal text-center px-6 py-4 text-xs uppercase tracking-widest font-semibold"
                        >
                          <Link to={leader.ctaHref}>
                            <span>{leader.ctaLabel}</span>
                            <span className="material-symbols-outlined text-base shrink-0">
                              arrow_forward
                            </span>
                          </Link>
                        </Button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* A9 · CTA BAND (Exact Reuse of Live CTASection.tsx)               */}
        {/* ================================================================ */}
        <CTASection />
      </main>

      <Footer />
    </div>
  );
};

export default About;
