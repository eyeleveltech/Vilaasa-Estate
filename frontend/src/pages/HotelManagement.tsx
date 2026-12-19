import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { CountryCodeSelect } from "@/components/CountryCodeSelect";
import { useToast } from "@/hooks/use-toast";
import api from "@/api/axios";
import {
  HOTEL_MGMT_IMAGES,
  commitmentPillars,
  whatWeManageCards,
  departmentTiles,
  financialControlCards,
  financialBenefits,
  capabilitiesList,
  wilsonStats,
  areasOfExpertiseChips,
  trackRecordHotels,
  hotelBrandPartners,
  feeStructureCards,
  feeBenefits,
  type TrackRecordHotel,
} from "@/data/hotelManagementData";

type CountryFilter = "all" | TrackRecordHotel["country"];

const countryFilterOptions: { value: CountryFilter; label: string }[] = [
  { value: "all", label: "All (9)" },
  { value: "UAE", label: "UAE (2)" },
  { value: "Qatar", label: "Qatar (2)" },
  { value: "Oman", label: "Oman (2)" },
  { value: "India", label: "India (3)" },
];

const HotelManagement = () => {
  const { toast } = useToast();
  const h3CarouselRef = useRef<HTMLDivElement | null>(null);
  const h7CarouselRef = useRef<HTMLDivElement | null>(null);

  const [countryFilter, setCountryFilter] = useState<CountryFilter>("all");
  const [tappedDualCards, setTappedDualCards] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedHotel, setSubmittedHotel] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    phoneCountryCode: "+91",
    phone: "",
    email: "",
    hotelName: "",
    city: "",
    rooms: "",
    currentlyManagedBy: "",
    message: "",
  });

  const filteredHotels =
    countryFilter === "all"
      ? trackRecordHotels
      : trackRecordHotels.filter((h) => h.country === countryFilter);

  const scrollContainer = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: number,
  ) => {
    const el = ref.current;
    if (!el) return;
    const step = Math.max(300, Math.floor(el.clientWidth * 0.75));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const handleFilterChange = (next: CountryFilter) => {
    setCountryFilter(next);
    if (h7CarouselRef.current) {
      h7CarouselRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  };

  const handleAssessmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.hotelName.trim() ||
      !formData.city.trim()
    ) {
      toast({
        title: "Please complete required fields",
        description: "Name, phone, email, hotel name, and city are required.",
        variant: "destructive",
      });
      return;
    }

    if (formData.name.trim().length < 2) {
      toast({
        title: "Invalid Name",
        description: "Please enter at least 2 characters for your name.",
        variant: "destructive",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      toast({
        title: "Invalid Email Address",
        description: "Please enter a valid business email address.",
        variant: "destructive",
      });
      return;
    }

    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (phoneDigits.length < 6) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number with at least 6 digits.",
        variant: "destructive",
      });
      return;
    }

    if (formData.rooms && Number(formData.rooms) < 1) {
      toast({
        title: "Invalid Room Count",
        description: "Number of rooms must be at least 1.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    setSubmittedHotel(null);

    const managedLabel = formData.currentlyManagedBy || "Not specified";
    const roomsLabel = formData.rooms ? `${formData.rooms} rooms` : "Rooms not specified";
    const summaryNotes = [
      `Hotel Name: ${formData.hotelName.trim()}`,
      `City: ${formData.city.trim()}`,
      `Inventory: ${roomsLabel}`,
      `Currently Managed By: ${managedLabel}`,
      formData.message.trim() ? `Message: ${formData.message.trim()}` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    try {
      await api.post("/inquiries", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: `${formData.phoneCountryCode} ${formData.phone.trim()}`,
        investmentType: "Hotel Management",
        investmentRange: roomsLabel,
        currency: "INR",
        source: "CONTACT_FORM",
        notes: summaryNotes,
      });

      setSubmittedHotel(`${formData.hotelName.trim()} (${formData.city.trim()})`);
      toast({
        title: "Hotel Assessment Request Received",
        description:
          "Thank you. Our hospitality leadership team will respond within 24 business hours.",
      });
      setFormData({
        name: "",
        phoneCountryCode: "+91",
        phone: "",
        email: "",
        hotelName: "",
        city: "",
        rooms: "",
        currentlyManagedBy: "",
        message: "",
      });
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string; errors?: string[] } } };
      const detail =
        apiErr?.response?.data?.errors?.[0] ||
        apiErr?.response?.data?.message ||
        "Please try again or write to info@vilaasaestates.com.";
      toast({
        title: "Unable to submit assessment request",
        description: detail,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="overflow-x-hidden bg-[#070D0A] text-[#FAFAFA] antialiased selection:bg-primary/20 selection:text-primary">
      <SEO
        title="Hotel Management Company in India & Middle East | Vilaasa Estates"
        description="Vilaasa Hotel Management takes full operational and strategic control of your hotel to maximise efficiency, guest satisfaction, and profitability on behalf of the owner."
        canonical="https://www.vilaasaestates.com/hotel-management"
      />

      <Navbar />

      <main className="pt-20 md:pt-24">
        {/* ================================================================ */}
        {/* H1 · HERO SECTION (S3 + S6)                                      */}
        {/* ================================================================ */}
        <section
          id="H1"
          className="relative px-4 md:px-8 xl:px-12 py-20 md:py-28 border-b border-border/40 overflow-hidden min-h-[82vh] flex items-center"
        >
          <div className="absolute inset-0 z-0 overflow-hidden">
            <img
              src={HOTEL_MGMT_IMAGES.heroLobby}
              alt="Luxury hotel lobby managed by Vilaasa Hotel Management"
              className="w-full h-full object-cover object-center scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070D0A] via-[#070D0A]/85 to-[#070D0A]/40 z-10" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070D0A] via-transparent to-black/70 z-10" />
            <div className="absolute top-1/3 left-1/4 w-[560px] h-[320px] bg-primary/15 blur-[150px] pointer-events-none rounded-full z-10" />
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
                  Hotel Management
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-light tracking-[-0.02em] leading-[1.08] text-foreground font-luxia">
                Maximise Every Hotel.
                <span className="font-serif italic text-primary block mt-1.5">
                  Deliver Exceptional Returns.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#81988C] leading-relaxed font-normal max-w-2xl">
                Vilaasa Hotel Management takes full operational and strategic control of the
                property to maximise efficiency, guest satisfaction, and profitability on behalf
                of the owner.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a href="#H10">
                  <Button
                    size="lg"
                    className="gap-2.5 px-7 py-6 text-xs uppercase tracking-widest font-semibold shadow-lg shadow-primary/15"
                  >
                    <span className="material-symbols-outlined text-lg">assessment</span>
                    <span>Request a Hotel Assessment</span>
                  </Button>
                </a>

                <a href="#H9">
                  <Button
                    variant="outline"
                    size="lg"
                    className="gap-2 px-7 py-6 text-xs uppercase tracking-widest font-semibold border-border/80 hover:border-primary/50 bg-[#070D0A]/55 backdrop-blur-sm"
                  >
                    <span>View Fee Structure</span>
                    <span className="material-symbols-outlined text-base">arrow_downward</span>
                  </Button>
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* H2 · OUR COMMITMENT. YOUR SUCCESS. (4 Pillar Cards · S6)         */}
        {/* ================================================================ */}
        <section id="H2" className="px-4 md:px-8 xl:px-12 py-16 md:py-24 bg-[#0B130F] border-b border-border/40">
          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <div className="flex items-center gap-2.5 text-primary text-xs font-bold uppercase tracking-[0.2em] mb-2">
                  <span className="h-px w-5 bg-current" />
                  <span>Our Commitment</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-light text-foreground">
                  Our Commitment.{" "}
                  <span className="font-serif italic text-primary">Your Success.</span>
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#81988C] max-w-md leading-relaxed">
                Every hospitality mandate is anchored on four disciplined pillars engineered to
                elevate guest loyalty while protecting owner capital.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {commitmentPillars.map((pillar, idx) => (
                <motion.article
                  key={pillar.title}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="p-7 rounded-lg bg-[#0C1A14] border border-white/10 hover:border-primary/40 transition-all hover:shadow-2xl hover:-translate-y-1 group"
                >
                  <div className="h-12 w-12 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-5 group-hover:scale-105 group-hover:bg-primary group-hover:text-black transition-all">
                    <span className="material-symbols-outlined text-2xl">{pillar.icon}</span>
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2.5">{pillar.title}</h3>
                  <p className="text-xs sm:text-sm text-[#81988C] leading-relaxed">
                    {pillar.description}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* H3 · WHAT WE MANAGE (10 Numbered Cards · 5x2 Desktop, Carousel)  */}
        {/* ================================================================ */}
        <section id="H3" className="px-4 md:px-8 xl:px-12 py-20 md:py-28 bg-[#070D0A] border-b border-border/40">
          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <div className="flex items-center gap-2.5 text-primary text-xs font-bold uppercase tracking-[0.2em] mb-2">
                  <span className="h-px w-5 bg-current" />
                  <span>What We Manage</span>
                </div>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light text-foreground">
                  Exceptional Hospitality.{" "}
                  <span className="font-serif italic text-primary">Sustained Performance.</span>
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#81988C] max-w-md leading-relaxed">
                Under a Vilaasa Hotel Management contract, we manage daily property operations to
                ensure guest satisfaction, staff efficiency, and financial profitability.
              </p>
            </div>

            <div
              ref={h3CarouselRef}
              tabIndex={0} role="region" aria-label="Hotel management services"
              className="flex md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-2 md:pb-0"
            >
              {whatWeManageCards.map((item) => (
                <article
                  key={item.id}
                  className="shrink-0 w-[82%] sm:w-[60%] md:w-auto snap-start p-5 rounded-lg bg-[#0C1A14] border border-white/10 hover:border-primary/40 transition-all hover:-translate-y-0.5 group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-black transition-colors">
                        <span className="material-symbols-outlined text-xl">{item.icon}</span>
                      </div>
                      <span className="text-xs font-mono font-bold text-[#81988C] tracking-wider">
                        {item.id}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#81988C] leading-relaxed">{item.description}</p>
                  </div>
                </article>
              ))}
            </div>

            {/* Mobile Carousel Arrows */}
            <div className="flex md:hidden items-center justify-end gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => scrollContainer(h3CarouselRef, -1)}
                aria-label="Previous management area"
                className="h-10 w-10 rounded-full border border-white/15 bg-[#0C1A14] flex items-center justify-center text-foreground hover:border-primary hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              <button
                type="button"
                onClick={() => scrollContainer(h3CarouselRef, 1)}
                aria-label="Next management area"
                className="h-10 w-10 rounded-full border border-white/15 bg-[#0C1A14] flex items-center justify-center text-foreground hover:border-primary hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* H4 · DEPARTMENTS WE RUN (10 Non-Clickable Tiles · Titles Only)   */}
        {/* ================================================================ */}
        <section id="H4" className="px-4 md:px-8 xl:px-12 py-20 md:py-28 bg-[#0B130F] border-b border-border/40">
          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <div className="inline-flex items-center gap-2.5 text-primary text-xs font-bold uppercase tracking-[0.2em] mb-2">
                <span className="h-px w-5 bg-current" />
                <span>End-to-End Operations</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light text-foreground">
                Departments <span className="font-serif italic text-primary">We Run</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#81988C] mt-3 leading-relaxed">
                Unified operational accountability across every guest-facing and back-of-house
                hotel division.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {departmentTiles.map((dept) => (
                <div
                  key={dept.title}
                  className="relative aspect-[4/3] rounded-lg overflow-hidden border border-white/10 bg-[#0C1A14] select-none cursor-default group"
                >
                  <img
                    src={dept.image}
                    alt={dept.title}
                    loading="lazy"
                    className="w-full h-full object-cover brightness-75 group-hover:scale-105 group-hover:brightness-90 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070D0A]/95 via-[#070D0A]/40 to-transparent pointer-events-none" />
                  <div className="absolute left-3.5 right-3.5 bottom-3.5 z-10">
                    <span className="block w-5 h-0.5 bg-primary mb-2" />
                    <span className="block text-xs sm:text-sm font-bold text-foreground leading-snug">
                      {dept.title}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* H5 · FINANCIAL CONTROLS & BUDGETS (S7)                           */}
        {/* ================================================================ */}
        <section id="H5" className="px-4 md:px-8 xl:px-12 py-20 md:py-28 bg-[#070D0A] border-b border-border/40 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 right-1/4 w-[480px] h-[260px] bg-[#DFAC2A]/5 blur-[130px] rounded-full" />

          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto relative z-10">
            {/* Editorial Top Header + Gold Quote Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2.5 text-[#DFAC2A] text-xs font-bold uppercase tracking-[0.2em] mb-2.5">
                  <span className="h-px w-5 bg-current" />
                  <span>Disciplined Financial Management</span>
                </div>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light text-foreground leading-tight">
                  Financial Controls{" "}
                  <span className="font-serif italic text-primary">and Budgets</span>
                </h2>
                <p className="text-sm sm:text-base text-[#81988C] mt-4 max-w-2xl leading-relaxed">
                  Robust financial stewardship ensures transparency, accountability, and
                  long-term value for the owner across every operating cycle.
                </p>
              </div>

              <div className="lg:col-span-5">
                <div className="relative rounded-lg bg-gradient-to-br from-[#0F1E17] via-[#0C1A14] to-[#09130E] border border-[#DFAC2A]/30 px-6 py-5 overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#DFAC2A] via-[#DFAC2A]/60 to-transparent" />
                  <p className="font-serif italic text-xl sm:text-2xl text-[#DFAC2A] leading-snug">
                    Transparency. Accountability. Performance.
                  </p>
                  <p className="text-xs text-[#81988C] mt-2 tracking-wide">
                    Always aligned with owner interests.
                  </p>
                </div>
              </div>
            </div>

            {/* Balanced 3-Column Equal-Height Financial Pillar Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {financialControlCards.map((card, idx) => (
                <motion.article
                  key={card.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="group relative overflow-hidden rounded-lg bg-gradient-to-b from-[#0E1E17] to-[#0B1611] border border-white/10 hover:border-[#DFAC2A]/50 p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl flex flex-col justify-between"
                >
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#DFAC2A]/75 via-[#DFAC2A]/25 to-transparent" />

                  <div>
                    <div className="flex items-center justify-between gap-3 mb-6">
                      <div className="h-12 w-12 rounded-lg bg-[#DFAC2A]/10 border border-[#DFAC2A]/25 flex items-center justify-center text-[#DFAC2A] group-hover:bg-[#DFAC2A] group-hover:text-[#070D0A] transition-colors">
                        <span className="material-symbols-outlined text-2xl">{card.icon}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="px-2.5 py-1 rounded-full bg-[#DFAC2A]/10 border border-[#DFAC2A]/25 text-[#DFAC2A] text-[10px] font-bold uppercase tracking-wider">
                          {card.badge}
                        </span>
                        <span className="text-xs font-mono font-bold text-[#81988C]">
                          {card.step}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-foreground mb-3 group-hover:text-[#DFAC2A] transition-colors">
                      {card.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#81988C] leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-2 text-[11px] font-medium text-[#B4C8BD]">
                    <span className="material-symbols-outlined text-primary text-sm shrink-0">
                      verified
                    </span>
                    <span>{card.takeaway}</span>
                  </div>
                </motion.article>
              ))}
            </div>

            {/* Structured 4-Card Governance Benefits Strip */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {financialBenefits.map((benefit) => (
                <div
                  key={benefit.title}
                  className="rounded-lg bg-[#0C1A14]/85 border border-white/10 hover:border-[#DFAC2A]/35 p-5 transition-colors flex items-start gap-3.5"
                >
                  <div className="h-9 w-9 rounded-lg bg-[#DFAC2A]/10 border border-[#DFAC2A]/20 flex items-center justify-center text-[#DFAC2A] shrink-0">
                    <span className="material-symbols-outlined text-lg">{benefit.icon}</span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-foreground mb-1">
                      {benefit.title}
                    </h4>
                    <p className="text-xs text-[#81988C] leading-relaxed">{benefit.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* H6 · CAPABILITIES (6-Col Desktop, 3x2 Tablet · S3)               */}
        {/* ================================================================ */}
        <section id="H6" className="px-4 md:px-8 xl:px-12 py-20 md:py-28 bg-[#0B130F] border-b border-border/40">
          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <div className="inline-flex items-center gap-2.5 text-primary text-xs font-bold uppercase tracking-[0.2em] mb-2">
                <span className="h-px w-5 bg-current" />
                <span>Core Capabilities</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light text-foreground">
                Proven leadership. Deep expertise.{" "}
                <span className="font-serif italic text-primary">Maximised performance.</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
              {capabilitiesList.map((cap) => (
                <article
                  key={cap.title}
                  className="p-5 rounded-lg bg-[#0C1A14] border border-white/10 hover:border-primary/40 transition-all hover:-translate-y-0.5 flex flex-col gap-3"
                >
                  <span className="material-symbols-outlined text-primary text-2xl">{cap.icon}</span>
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-foreground leading-snug">
                    {cap.title}
                  </h3>
                  <p className="text-xs text-[#81988C] leading-relaxed">{cap.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* H7 · LEADERSHIP & 9-HOTEL FILTERABLE TRACK RECORD (S3)           */}
        {/* ================================================================ */}
        <section id="H7" className="px-4 md:px-8 xl:px-12 py-20 md:py-28 bg-[#070D0A] border-b border-border/40">
          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <div className="flex items-center gap-2.5 text-primary text-xs font-bold uppercase tracking-[0.2em] mb-2">
                  <span className="h-px w-5 bg-current" />
                  <span>Leadership &amp; Track Record</span>
                </div>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light text-foreground">
                  Hotels our leadership{" "}
                  <span className="font-serif italic text-primary">has run.</span>
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#81988C] max-w-md leading-relaxed">
                Senior hospitality leadership with a proven record across landmark urban hotels,
                flagship airport lounges, and destination resorts.
              </p>
            </div>

            {/* Wilson Rayan Band */}
            <div className="rounded-lg bg-[#0C1A14] border border-white/10 p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
              <div className="lg:col-span-3 flex justify-center">
                {HOTEL_MGMT_IMAGES.wilsonRayanPortrait ? (
                  <img
                    src={HOTEL_MGMT_IMAGES.wilsonRayanPortrait}
                    alt="Wilson Rayan — Group General Manager"
                    className="w-full max-w-[240px] aspect-square object-cover object-top rounded-lg border border-[#DFAC2A]/40 shadow-xl"
                  />
                ) : (
                  <div className="w-full max-w-[240px] aspect-[4/5] rounded-lg border border-[#DFAC2A]/35 bg-gradient-to-br from-[#0F2119] to-[#08120D] flex flex-col items-center justify-center p-5 text-center relative">
                    <div className="h-20 w-20 rounded-full border border-[#DFAC2A]/40 bg-[#DFAC2A]/10 text-[#DFAC2A] font-luxia text-3xl flex items-center justify-center mb-3.5">
                      WR
                    </div>
                    <p className="text-sm font-bold text-foreground">Wilson Rayan</p>
                    <p className="text-xs text-[#81988C] mt-0.5">Group General Manager</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#070D0A]/85 border border-[#DFAC2A]/35 text-[#DFAC2A] text-[10px] font-bold uppercase tracking-wider">
                      <span className="material-symbols-outlined text-xs">photo_camera</span>
                      Portrait Ready to Swap
                    </span>
                  </div>
                )}
              </div>

              <div className="lg:col-span-9">
                <span className="text-[#DFAC2A] uppercase tracking-[0.2em] text-[11px] font-bold block mb-1">
                  Group General Manager · Hospitality Leadership
                </span>
                <h3 className="font-luxia text-3xl font-light text-foreground">Wilson Rayan</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 mt-5">
                  {wilsonStats.map((stat) => (
                    <div
                      key={stat.value}
                      className="rounded-lg bg-[#070D0A]/75 border border-white/10 p-4"
                    >
                      <p className="text-sm font-bold text-[#DFAC2A] mb-1">{stat.value}</p>
                      <p className="text-xs text-[#81988C] leading-snug">{stat.label}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 pt-5 border-t border-white/10">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#81988C] mb-2.5">
                    Areas of Expertise
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {areasOfExpertiseChips.map((chip) => (
                      <span
                        key={chip}
                        className="px-3 py-1.5 rounded-full border border-primary/35 bg-primary/5 text-primary text-xs font-semibold"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Filter Chips + Carousel Arrows */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter hotels by country">
                {countryFilterOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleFilterChange(opt.value)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                      countryFilter === opt.value
                        ? "bg-primary border-primary text-[#05110A]"
                        : "bg-[#0C1A14] border-white/15 text-[#81988C] hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollContainer(h7CarouselRef, -1)}
                  aria-label="Previous hotels"
                  className="h-10 w-10 rounded-full border border-white/15 bg-[#0C1A14] flex items-center justify-center text-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  <span className="material-symbols-outlined">chevron_left</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollContainer(h7CarouselRef, 1)}
                  aria-label="Next hotels"
                  className="h-10 w-10 rounded-full border border-white/15 bg-[#0C1A14] flex items-center justify-center text-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </div>
            </div>

            {/* 9-Hotel Track Record Carousel */}
            <div
              ref={h7CarouselRef}
              tabIndex={0} role="region" aria-label="Hotel portfolio"
              className="flex gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2"
            >
              {filteredHotels.map((hotel) => {
                const hasHoverImage = Boolean(hotel.hoverImage);
                const isTapped = Boolean(tappedDualCards[hotel.name]);

                return (
                  <article
                    key={hotel.name}
                    className="group shrink-0 w-[88%] sm:w-[48%] lg:w-[calc((100%-40px)/3)] snap-start rounded-lg bg-[#0C1A14] border border-white/10 hover:border-primary/40 transition-all overflow-hidden flex flex-col"
                  >
                    {hotel.image ? (
                      <div
                        onClick={
                          hasHoverImage
                            ? () =>
                                setTappedDualCards((prev) => ({
                                  ...prev,
                                  [hotel.name]: !prev[hotel.name],
                                }))
                            : undefined
                        }
                        className={`relative aspect-[4/3] overflow-hidden border-b border-white/10 bg-[#070D0A] ${
                          hasHoverImage ? "cursor-pointer" : ""
                        }`}
                      >
                        {/* Primary Image Layer */}
                        <div
                          className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                            hasHoverImage
                              ? isTapped
                                ? "opacity-0 group-hover:opacity-0"
                                : "opacity-100 group-hover:opacity-0"
                              : "opacity-100"
                          }`}
                        >
                          {hotel.imageFit === "contain-ambient" ? (
                            <>
                              <img
                                src={hotel.image}
                                alt=""
                                aria-hidden="true"
                                decoding="async"
                                className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl brightness-[0.34] saturate-125"
                              />
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070D0A]/25 via-transparent to-[#070D0A]/70" />
                              <img
                                src={hotel.image}
                                alt={hotel.name}
                                decoding="async"
                                className="relative z-[1] w-full h-full object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.65)] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                              />
                            </>
                          ) : (
                            <img
                              src={hotel.image}
                              alt={hotel.name}
                              decoding="async"
                              style={{ objectPosition: hotel.imagePosition || "50% 50%" }}
                              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                            />
                          )}
                        </div>

                        {/* Secondary Hover/Tap Image Layer */}
                        {hotel.hoverImage && (
                          <div
                            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                              isTapped
                                ? "opacity-100"
                                : "opacity-0 group-hover:opacity-100"
                            }`}
                          >
                            {hotel.hoverImageFit === "contain-ambient" ? (
                              <>
                                <img
                                  src={hotel.hoverImage}
                                  alt=""
                                  aria-hidden="true"
                                  decoding="async"
                                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl brightness-[0.34] saturate-125"
                                />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070D0A]/25 via-transparent to-[#070D0A]/70" />
                                <img
                                  src={hotel.hoverImage}
                                  alt={`${hotel.name} — alternate view`}
                                  decoding="async"
                                  className="relative z-[1] w-full h-full object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.65)] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                                />
                              </>
                            ) : (
                              <img
                                src={hotel.hoverImage}
                                alt={`${hotel.name} — alternate view`}
                                decoding="async"
                                style={{
                                  objectPosition: hotel.hoverImagePosition || "50% 50%",
                                }}
                                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                              />
                            )}
                          </div>
                        )}

                        <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#070D0A]/55 via-transparent to-transparent" />
                        <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-[#070D0A]/85 backdrop-blur-sm border border-primary/35 text-primary text-[10px] font-bold uppercase tracking-widest">
                          {hotel.country}
                        </span>
                        {hasHoverImage && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-3 right-3 z-10 flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#070D0A]/75 backdrop-blur-sm border border-white/15"
                          >
                            <span
                              className={`h-1.5 rounded-full transition-all duration-500 ${
                                isTapped
                                  ? "w-1.5 bg-white/40"
                                  : "w-3 bg-primary group-hover:w-1.5 group-hover:bg-white/40"
                              }`}
                            />
                            <span
                              className={`h-1.5 rounded-full transition-all duration-500 ${
                                isTapped
                                  ? "w-3 bg-primary"
                                  : "w-1.5 bg-white/40 group-hover:w-3 group-hover:bg-primary"
                              }`}
                            />
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="relative aspect-[4/3] bg-gradient-to-br from-[#0E2017] to-[#07100C] border-b border-white/10 p-4 flex flex-col justify-between">
                        <span className="self-start px-2.5 py-1 rounded-full bg-[#070D0A]/85 border border-primary/35 text-primary text-[10px] font-bold uppercase tracking-widest">
                          {hotel.country}
                        </span>
                        <div className="text-center py-2">
                          <span className="material-symbols-outlined text-3xl text-[#DFAC2A]/60 block mb-1">
                            {hotel.icon || "domain"}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#DFAC2A]/85">
                            Hotel Photo Ready to Swap
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="p-5 flex-1 flex flex-col gap-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#DFAC2A]">
                          {hotel.city}
                        </p>
                        <h4 className="text-base font-bold text-foreground mt-1 leading-snug">
                          {hotel.name}
                        </h4>
                      </div>

                      <ul className="space-y-2.5 pt-3 border-t border-white/10">
                        {hotel.bullets.map((bullet, bIdx) => (
                          <li
                            key={bIdx}
                            className="flex items-start gap-2 text-xs text-[#81988C] leading-relaxed"
                          >
                            <span className="material-symbols-outlined text-primary text-sm shrink-0 mt-0.5">
                              check_circle
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      {hotel.responsibilities && hotel.responsibilities.length > 0 && (
                        <div className="mt-auto pt-3 border-t border-white/10">
                          <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#81988C] mb-2">
                            Key Responsibilities
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {hotel.responsibilities.map((item) => (
                              <span
                                key={item}
                                className="px-2.5 py-1 rounded-full bg-[#070D0A]/80 border border-primary/25 text-[#B4C8BD] text-[10.5px] font-medium leading-none"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* H8 · BRAND PARTNERSHIPS (Exact 20 Brands · 5x4 Grid)             */}
        {/* ================================================================ */}
        <section id="H8" className="px-4 md:px-8 xl:px-12 py-20 md:py-28 bg-[#0B130F] border-b border-border/40">
          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <div className="inline-flex items-center gap-2.5 text-primary text-xs font-bold uppercase tracking-[0.2em] mb-2">
                <span className="h-px w-5 bg-current" />
                <span>Global Brand Access</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light text-foreground">
                <strong className="font-semibold text-primary">We can arrange partnerships</strong> with{" "}
                <span className="font-serif italic text-foreground/95">reputed hotel brands.</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#81988C] mt-3 leading-relaxed">
                Strategic brand affiliation, franchising advisory, and operator alignment with
                leading global hospitality groups.
              </p>
            </div>

            <div
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5"
              aria-label="20 Reputed Hotel Brand Partnerships"
            >
              {hotelBrandPartners.map((brand) => (
                <div
                  key={brand.name}
                  title={brand.name}
                  className="group min-h-[92px] rounded-lg bg-[#0C1A14] border border-white/10 hover:border-primary/40 p-4 flex items-center justify-center text-center transition-all hover:-translate-y-0.5"
                >
                  {brand.logoSvg ? (
                    <img
                      src={brand.logoSvg}
                      alt={brand.name}
                      loading="lazy"
                      decoding="async"
                      className="max-h-11 max-w-[160px] w-auto object-contain brightness-0 invert opacity-75 group-hover:opacity-100 transition-opacity"
                    />
                  ) : (
                    <div
                      role="img"
                      aria-label={brand.name}
                      className="flex flex-col items-center gap-1 opacity-65 group-hover:opacity-100 transition-all text-[#FAFAFA]"
                    >
                      <span
                        className={
                          brand.sansStyle
                            ? "font-sans font-extrabold tracking-[0.11em] text-xs uppercase leading-tight"
                            : "font-serif font-semibold tracking-[0.06em] text-sm leading-tight"
                        }
                      >
                        {brand.displayMain}
                      </span>
                      <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#81988C] group-hover:text-primary transition-colors">
                        {brand.displaySub}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* H9 · FEE STRUCTURE (Public Figures Confirmed · S10)              */}
        {/* ================================================================ */}
        <section id="H9" className="px-4 md:px-8 xl:px-12 py-20 md:py-28 bg-[#070D0A] border-b border-border/40 relative overflow-hidden">
          <div className="pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 w-[560px] h-[220px] bg-[#DFAC2A]/5 blur-[130px] rounded-full" />

          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto relative z-10">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <div className="inline-flex items-center gap-2.5 text-[#DFAC2A] text-xs font-bold uppercase tracking-[0.2em] mb-2.5">
                <span className="h-px w-5 bg-current" />
                <span>Aligned Commercial Terms</span>
                <span className="h-px w-5 bg-current" />
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light text-foreground leading-tight">
                Professional Hotel Management{" "}
                <span className="font-serif italic text-primary">for Higher Returns</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#81988C] mt-3.5 leading-relaxed">
                A transparent, performance-aligned fee framework designed to reward sustained gross
                operating profit growth and long-term asset value.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {feeStructureCards.map((fee, idx) => (
                <motion.article
                  key={fee.eyebrow}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.07 }}
                  className={`group relative overflow-hidden rounded-lg p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl flex flex-col justify-between ${
                    fee.featured
                      ? "bg-gradient-to-b from-[#11241B] via-[#0D1C15] to-[#0A1510] border border-[#DFAC2A]/45 shadow-[0_14px_40px_rgba(0,0,0,0.45)]"
                      : "bg-gradient-to-b from-[#0E1E17] to-[#0B1611] border border-white/10 hover:border-[#DFAC2A]/50"
                  }`}
                >
                  <div
                    className={`absolute top-0 left-0 right-0 h-[2px] ${
                      fee.featured
                        ? "bg-gradient-to-r from-primary via-[#DFAC2A] to-[#DFAC2A]/40"
                        : "bg-gradient-to-r from-[#DFAC2A]/70 via-[#DFAC2A]/20 to-transparent"
                    }`}
                  />

                  <div>
                    {/* Top Row: Gold Icon + Fee Category Tag */}
                    <div className="flex items-center justify-between gap-2 mb-6">
                      <div className="h-10 w-10 rounded-lg bg-[#DFAC2A]/10 border border-[#DFAC2A]/25 flex items-center justify-center text-[#DFAC2A] group-hover:bg-[#DFAC2A] group-hover:text-[#070D0A] transition-colors">
                        <span className="material-symbols-outlined text-xl">{fee.icon}</span>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          fee.featured
                            ? "bg-primary/10 border-primary/35 text-primary"
                            : "bg-white/[0.03] border-white/10 text-[#81988C]"
                        }`}
                      >
                        {fee.tag}
                      </span>
                    </div>

                    {/* Fee Name */}
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/85 mb-3">
                      {fee.eyebrow}
                    </p>

                    {/* Uniform Baseline-Aligned Metric Block */}
                    <div className="min-h-[86px] flex flex-col justify-center pb-4 border-b border-white/10">
                      <p className="font-luxia text-4xl font-light text-[#DFAC2A] leading-none tracking-tight">
                        {fee.metric}
                      </p>
                      <p className="text-xs font-medium text-[#B4C8BD] mt-2 leading-snug">
                        {fee.metricSublabel}
                      </p>
                    </div>

                    {/* Concise Description */}
                    <p className="text-xs sm:text-sm text-[#81988C] leading-relaxed pt-4">
                      {fee.description}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {feeBenefits.map((benefit) => (
                <div
                  key={benefit.label}
                  className="flex items-center gap-3 px-4 py-3.5 rounded-lg bg-[#0C1A14]/85 border border-white/10 hover:border-primary/35 transition-colors"
                >
                  <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-lg">{benefit.icon}</span>
                  </div>
                  <span className="text-xs font-semibold text-foreground">{benefit.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* H10 · REQUEST A HOTEL ASSESSMENT (8-Field Form · S10)            */}
        {/* ================================================================ */}
        <section id="H10" className="px-4 md:px-8 xl:px-12 py-20 md:py-28 bg-[#0B130F]">
          <div className="max-w-[1440px] 2xl:max-w-[1536px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <div className="flex items-center gap-2.5 text-primary text-xs font-bold uppercase tracking-[0.2em] mb-2">
                  <span className="h-px w-5 bg-current" />
                  <span>Initial Property Assessment</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-light text-foreground leading-tight">
                  Your Property. Our Expertise.{" "}
                  <span className="font-serif italic text-primary">Shared Success.</span>
                </h2>
                <p className="text-sm text-[#81988C] mt-4 leading-relaxed">
                  Share your property details for a confidential operational review and tailored
                  hotel management proposal.
                </p>
              </div>

              <div className="rounded-lg overflow-hidden border border-white/10 aspect-video">
                <img
                  src={HOTEL_MGMT_IMAGES.duskPool}
                  alt="Luxury resort infinity pool at dusk"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="pt-4 border-t border-white/10 space-y-1.5 lg:space-y-3 text-sm text-[#81988C]">
                <a
                  href="mailto:info@vilaasaestates.com"
                  className="flex items-center gap-2.5 min-h-[40px] py-1.5 lg:min-h-0 lg:py-0 break-all hover:text-foreground transition-colors"
                >
                  <span className="material-symbols-outlined text-primary text-lg shrink-0">mail</span>
                  <span>info@vilaasaestates.com</span>
                </a>
                <a
                  href="tel:+914443570713"
                  className="flex items-center gap-2.5 min-h-[40px] py-1.5 lg:min-h-0 lg:py-0 hover:text-foreground transition-colors"
                >
                  <span className="material-symbols-outlined text-primary text-lg shrink-0">call</span>
                  <span>044 4357 0713 · Chennai &amp; Dubai Advisory Desks</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-lg bg-[#0C1A14] border border-white/15 p-6 sm:p-8 md:p-10">
              <h3 className="text-xl font-light text-foreground mb-1">
                Request a Hotel Assessment
              </h3>
              <p className="text-xs sm:text-sm text-[#81988C] mb-6">
                Our hospitality leadership team will respond within 24 business hours.
              </p>

              <form onSubmit={handleAssessmentSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="hm-name" className="text-xs font-medium text-foreground/90">
                      Name <span className="text-primary">*</span>
                    </label>
                    <input
                      id="hm-name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Your full name"
                      className="w-full rounded-md border border-white/15 bg-[#070D0A] px-3.5 py-2.5 text-sm text-foreground placeholder:text-[#81988C] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="hm-email" className="text-xs font-medium text-foreground/90">
                      Email <span className="text-primary">*</span>
                    </label>
                    <input
                      id="hm-email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                      placeholder="name@company.com"
                      className="w-full rounded-md border border-white/15 bg-[#070D0A] px-3.5 py-2.5 text-sm text-foreground placeholder:text-[#81988C] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="hm-phone" className="text-xs font-medium text-foreground/90">
                    Phone <span className="text-primary">*</span>
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <CountryCodeSelect
                      value={formData.phoneCountryCode}
                      onChange={(code) =>
                        setFormData((p) => ({ ...p, phoneCountryCode: code }))
                      }
                    />
                    <input
                      id="hm-phone"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="98000 00000"
                      className="w-full rounded-md border border-white/15 bg-[#070D0A] px-3.5 py-2.5 text-sm text-foreground placeholder:text-[#81988C] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="hm-hotel" className="text-xs font-medium text-foreground/90">
                      Hotel Name <span className="text-primary">*</span>
                    </label>
                    <input
                      id="hm-hotel"
                      type="text"
                      required
                      value={formData.hotelName}
                      onChange={(e) => setFormData((p) => ({ ...p, hotelName: e.target.value }))}
                      placeholder="Property or project name"
                      className="w-full rounded-md border border-white/15 bg-[#070D0A] px-3.5 py-2.5 text-sm text-foreground placeholder:text-[#81988C] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="hm-city" className="text-xs font-medium text-foreground/90">
                      City <span className="text-primary">*</span>
                    </label>
                    <input
                      id="hm-city"
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) => setFormData((p) => ({ ...p, city: e.target.value }))}
                      placeholder="e.g. Chennai, Dubai, Muscat"
                      className="w-full rounded-md border border-white/15 bg-[#070D0A] px-3.5 py-2.5 text-sm text-foreground placeholder:text-[#81988C] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="hm-rooms" className="text-xs font-medium text-foreground/90">
                      Rooms <span className="text-primary">*</span>
                    </label>
                    <input
                      id="hm-rooms"
                      type="number"
                      min={1}
                      required
                      value={formData.rooms}
                      onChange={(e) => setFormData((p) => ({ ...p, rooms: e.target.value }))}
                      placeholder="Number of keys"
                      className="w-full rounded-md border border-white/15 bg-[#070D0A] px-3.5 py-2.5 text-sm text-foreground placeholder:text-[#81988C] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="hm-managed" className="text-xs font-medium text-foreground/90">
                      Currently Managed By
                    </label>
                    <select aria-label="Current operator"
                      id="hm-managed"
                      value={formData.currentlyManagedBy}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, currentlyManagedBy: e.target.value }))
                      }
                      className="w-full rounded-md border border-white/15 bg-[#070D0A] px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
                    >
                      <option value="">Select current operating model</option>
                      <option value="Owner-Operated / Independent">
                        Owner-Operated / Independent
                      </option>
                      <option value="Domestic Hotel Operator">Domestic Hotel Operator</option>
                      <option value="International Brand / Franchise">
                        International Brand / Franchise
                      </option>
                      <option value="Pre-Opening / Under Development">
                        Pre-Opening / Under Development
                      </option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="hm-message" className="text-xs font-medium text-foreground/90">
                    Message
                  </label>
                  <textarea
                    id="hm-message"
                    rows={3}
                    value={formData.message}
                    onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Share property positioning, target timeline, or brand affiliation goals..."
                    className="w-full rounded-md border border-white/15 bg-[#070D0A] px-3.5 py-2.5 text-sm text-foreground placeholder:text-[#81988C] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 resize-y"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full h-auto min-h-12 whitespace-normal gap-2 px-3 py-3 text-xs uppercase tracking-widest font-semibold"
                >
                  <span className="material-symbols-outlined text-base">send</span>
                  <span>
                    {isSubmitting ? "Submitting Request..." : "Submit Hotel Assessment Request"}
                  </span>
                </Button>

                {submittedHotel && (
                  <div
                    role="status"
                    className="flex items-center gap-2.5 rounded-lg border border-primary/35 bg-primary/10 px-4 py-3 text-xs font-medium text-primary"
                  >
                    <span className="material-symbols-outlined text-base shrink-0">
                      check_circle
                    </span>
                    <span>
                      Assessment request for <strong>{submittedHotel}</strong> has been submitted
                      to our advisory desk.
                    </span>
                  </div>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default HotelManagement;
