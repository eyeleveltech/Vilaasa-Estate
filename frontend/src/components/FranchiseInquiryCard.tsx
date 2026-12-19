import React, { useState } from "react";
import {
  Mail,
  MessageCircle,
  Phone,
  CheckCircle2,
  Send,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "@/api/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FranchiseInquiryCardProps {
  franchiseName: string;
  propertyId?: string;
  contactEmail?: string;
  contactWhatsapp?: string;
  contactPhone?: string;
  ctaLabel?: string;
  interest?: string;
  ctaSource?: "hero" | "fofo_card" | "contact_card" | "faq" | "listing";
  /** Overrides the card heading (defaults to ctaLabel). */
  heading?: string;
  /** DOM id; override when rendered twice on a page (e.g. inside a modal). */
  cardId?: string;
  inDialog?: boolean;
}

const sanitizeWhatsappNumber = (raw?: string): string => {
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  // Auto-prepend India country code 91 for standard 10-digit Indian mobile numbers
  if (digits.length === 10) return `91${digits}`;
  return digits;
};

export const FranchiseInquiryCard: React.FC<FranchiseInquiryCardProps> = ({
  franchiseName,
  propertyId,
  contactEmail,
  contactWhatsapp,
  contactPhone,
  ctaLabel = "Know more details",
  interest = "GENERAL",
  ctaSource = "contact_card",
  heading,
  cardId = "franchise-contact-card",
  inDialog = false,
}) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const waDigits = sanitizeWhatsappNumber(contactWhatsapp);
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Hello Vilaasa Estates, I would like to know more details about the ${franchiseName} franchise opportunity.`,
      )}`
    : "";

  const displayPhone = contactPhone || contactWhatsapp || "";
  const telHref = displayPhone ? `tel:${displayPhone.replace(/\s+/g, "")}` : "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();

    if (cleanName.length < 2) {
      toast.error("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (cleanPhone.replace(/\D/g, "").length < 7) {
      toast.error("Please enter a valid mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/inquiries", {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        investmentType: "franchise",
        investmentRange: `Franchise \u2013 ${interest}`,
        franchiseModel: interest,
        ctaSource,
        currency: "INR",
        propertyId: propertyId || undefined,
        source: "FRANCHISE_DETAIL",
        notes: `Direct franchise inquiry for ${franchiseName} (no-OTP form)`,
      });

      setSubmitted(true);
      toast.success("Thank you! Our franchise advisory desk will contact you shortly.");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Unable to submit inquiry right now. Please try again or reach us on WhatsApp.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id={cardId}
      className={inDialog
        ? "isolate max-h-[calc(90dvh-2px)] overflow-y-auto overscroll-contain scroll-pt-14 px-4 pb-4 sm:px-6 sm:pb-6 space-y-5"
        : "rounded-lg border border-gold/25 bg-[#0a140f]/95 p-6 sm:p-7 shadow-2xl shadow-black/40 space-y-6"}
    >
      <div className={inDialog ? "sticky top-0 z-10 -mx-4 sm:-mx-6 bg-[#0a140f] pl-4 sm:pl-6 pr-12 py-4 sm:pt-6" : ""}>
        <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          Franchise Advisory Desk
        </span>
      </div>
      <div className="space-y-2 border-b border-border/60 pb-4 !mt-2">
        <h3 className="font-luxia text-xl sm:text-2xl font-light text-foreground break-words">
          {heading || ctaLabel}
        </h3>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Share your details below for a confidential callback — no OTP required.
        </p>
      </div>

      {submitted ? (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-5 text-center space-y-3">
          <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
          <h4 className="text-base font-semibold text-foreground">
            Request Received
          </h4>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Our franchise advisory team has received your inquiry for{" "}
            <strong className="text-foreground">{franchiseName}</strong> and will reach out shortly.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setSubmitted(false);
              setName("");
              setEmail("");
              setPhone("");
            }}
            className="text-xs"
          >
            Submit Another Inquiry
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor={`${cardId}-name`} className="text-xs font-medium text-foreground/90">
              Full Name <span className="text-gold">*</span>
            </Label>
            <Input
              id={`${cardId}-name`}
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="h-11 bg-background/70 border-border/80 focus:border-gold"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`${cardId}-email`} className="text-xs font-medium text-foreground/90">
              Email Address <span className="text-gold">*</span>
            </Label>
            <Input
              id={`${cardId}-email`}
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="h-11 bg-background/70 border-border/80 focus:border-gold"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`${cardId}-phone`} className="text-xs font-medium text-foreground/90">
              Mobile Number <span className="text-gold">*</span>
            </Label>
            <Input
              id={`${cardId}-phone`}
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="h-11 bg-background/70 border-border/80 focus:border-gold"
            />
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-auto min-h-11 whitespace-normal bg-gold text-gold-foreground hover:bg-gold/90 font-semibold uppercase tracking-[0.14em] text-xs"
          >
            <Send className="h-3.5 w-3.5 mr-2" />
            {submitting ? "Submitting..." : ctaLabel}
          </Button>
        </form>
      )}

      {/* Direct Office WhatsApp & Email */}
      {(waHref || contactEmail || telHref) && (
        <div className="space-y-3 border-t border-border/60 pt-5">

          <div className="space-y-1 lg:space-y-2 pt-1 text-xs text-muted-foreground">
            {contactEmail && (
              <a
                href={`mailto:${contactEmail}`}
                className="flex items-center gap-2.5 min-h-[40px] py-1.5 lg:min-h-0 lg:py-0 hover:text-foreground transition-colors break-all"
              >
                <Mail className="h-3.5 w-3.5 text-gold shrink-0" />
                <span>{contactEmail}</span>
              </a>
            )}
            {displayPhone && (
              <a
                href={telHref}
                className="flex items-center gap-2.5 min-h-[40px] py-1.5 lg:min-h-0 lg:py-0 hover:text-foreground transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-gold shrink-0" />
                <span>{displayPhone}</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
