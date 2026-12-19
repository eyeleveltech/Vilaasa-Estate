import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { FranchiseInquiryCard } from "@/components/FranchiseInquiryCard";

interface FranchiseInquiryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  franchiseName: string;
  propertyId?: string;
  /** Model code (e.g. FOCO, FOFO) or GENERAL. */
  interest?: string;
  ctaSource?: "hero" | "fofo_card" | "contact_card" | "faq" | "listing";
  contactEmail?: string;
  contactWhatsapp?: string;
  contactPhone?: string;
  ctaLabel?: string;
}

/**
 * Dialog wrapper around the existing FranchiseInquiryCard (no duplicated form).
 * Heading: "<interest> details · <franchise>" for a model code, else
 * "Know more · <franchise>".
 */
export const FranchiseInquiryModal: React.FC<FranchiseInquiryModalProps> = ({
  open,
  onOpenChange,
  franchiseName,
  propertyId,
  interest = "GENERAL",
  ctaSource = "contact_card",
  contactEmail,
  contactWhatsapp,
  contactPhone,
  ctaLabel,
}) => {
  const isModelCode = interest !== "GENERAL";
  const heading = isModelCode
    ? `${interest} details · ${franchiseName}`
    : `Know more · ${franchiseName}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="block max-w-lg overflow-hidden border-gold/25 bg-[#0a140f] p-0 sm:p-0">
        <DialogTitle className="sr-only">{heading}</DialogTitle>
        <DialogDescription className="sr-only">
          Share your name, email and mobile number and our franchise team will
          get back to you.
        </DialogDescription>
        <FranchiseInquiryCard
          cardId="franchise-modal-card"
          inDialog
          heading={heading}
          franchiseName={franchiseName}
          propertyId={propertyId}
          contactEmail={contactEmail}
          contactWhatsapp={contactWhatsapp}
          contactPhone={contactPhone}
          ctaLabel={ctaLabel}
          interest={interest}
          ctaSource={ctaSource}
        />
      </DialogContent>
    </Dialog>
  );
};

export default FranchiseInquiryModal;
