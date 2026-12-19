import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Clock, User, Mail, Phone } from "lucide-react";
import api from "@/api/axios";

interface CalanderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (data: {
    date: Date;
    time: string;
    name: string;
    email: string;
    phone: string;
    notes?: string;
  }) => void | Promise<boolean>;
  propertyName: string;
  propertyId?: string;
}

const standardSlots = [
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
];

const LEAD_PROFILE_STORAGE_KEY = "vilaasa-lead-profile";

export const CalanderDialog = ({
  open,
  onOpenChange,
  onConfirm,
  propertyName,
  propertyId,
}: CalanderDialogProps) => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState("");
  const [availableSlots, setAvailableSlots] = useState<string[]>(standardSlots);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [slotError, setSlotError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Client Details
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  // Load saved lead profile on open
  useEffect(() => {
    if (open) {
      if (typeof window !== "undefined") {
        try {
          const raw = localStorage.getItem(LEAD_PROFILE_STORAGE_KEY);
          if (raw) {
            const saved = JSON.parse(raw);
            if (saved.name) setName(saved.name);
            if (saved.email) setEmail(saved.email);
            if (saved.phone) {
              const code = saved.phoneCountryCode || "";
              setPhone(code ? `${code} ${saved.phone}`.trim() : saved.phone);
            }
          }
        } catch {
          // ignore parsing error
        }
      }
    } else {
      // Reset selections on close
      setSelectedDate(undefined);
      setSelectedTime("");
      setBookedSlots([]);
    }
  }, [open]);

  // Fetch real-time available slots for the selected date
  const fetchSlots = useCallback(
    async (date: Date, signal: AbortSignal) => {
      setSlotError(false);
      setLoadingSlots(true);
      try {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const dateStr = `${year}-${month}-${day}`;

        const params: Record<string, string> = { date: dateStr };
        if (propertyId) params.propertyId = propertyId;

        const res = await api.get("/site-visits/slots", { params, signal });
        if (signal.aborted) return;
        if (!res.data.success || !res.data.data) throw new Error("Missing availability");
        setAvailableSlots(res.data.data.availableSlots || standardSlots);
        setBookedSlots(res.data.data.bookedSlots || []);
      } catch {
        if (signal.aborted) return;
        setSlotError(true);
        setAvailableSlots([]);
        setBookedSlots([]);
      } finally {
        if (!signal.aborted) setLoadingSlots(false);
      }
    },
    [propertyId],
  );

  useEffect(() => {
    setSelectedTime("");
    if (!selectedDate || !open) return;
    const controller = new AbortController();
    void fetchSlots(selectedDate, controller.signal);
    return () => controller.abort();
  }, [selectedDate, fetchSlots, open]);

  const disabledDays = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today || date.getDay() === 0;
  };

  const handleConfirm = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting || loadingSlots || slotError || !selectedDate || !selectedTime || !name.trim() || !email.trim() || !phone.trim()) {
      return;
    }

    // Persist lead profile
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(
          LEAD_PROFILE_STORAGE_KEY,
          JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            updatedAt: new Date().toISOString(),
          }),
        );
      } catch {
        // ignore
      }
    }

    setSubmitting(true);
    try {
      const confirmed = await onConfirm({
        date: selectedDate,
        time: selectedTime,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        notes: notes.trim() || undefined,
      });
      if (confirmed !== false) onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={next => { if (!submitting) onOpenChange(next); }}>
      <DialogContent className="w-[calc(100vw-1.5rem)] max-w-lg flex flex-col gap-0 max-h-[90dvh] overflow-hidden bg-background border-border p-0 sm:p-0">
        <DialogHeader className="text-left p-4 sm:p-6 pr-12 sm:pr-14 pb-2 sm:pb-3">
          <DialogTitle className="text-lg sm:text-xl font-light leading-tight">
            Schedule Private Inspection
            <span className="block text-sm font-medium text-primary mt-1 break-words">{propertyName}</span>
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground [@media(max-height:480px)]:sr-only">
            Select an available date and time for an exclusive private walkthrough accompanied by our Senior Partner.
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          <motion.form
            onSubmit={handleConfirm}
            key="calendar-step"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="min-h-0 min-w-0 overflow-y-auto overscroll-contain px-4 pb-4 sm:px-6 sm:pb-6 pt-2 space-y-5"
          >
            {/* 1. Date Picker */}
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
                1. Select Inspection Date
              </Label>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                disabled={submitting || disabledDays}
                className="mx-auto w-full rounded-md border p-2 sm:p-3"
                classNames={{
                  month: "min-w-0 w-full space-y-3",
                  head_row: "grid grid-cols-7",
                  head_cell: "text-center text-xs font-medium text-muted-foreground",
                  row: "grid grid-cols-7 mt-1",
                  cell: "min-w-0 p-0 text-center",
                  day: "h-9 sm:h-10 w-full rounded-md text-sm [&:not([aria-selected=true]):not(:disabled)]:hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none",
                }}
              />
            </div>

            {/* 2. Slot Picker */}
            {selectedDate && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    2. Choose Available Time Slot
                  </Label>
                  {loadingSlots && (
                    <span className="text-xs text-muted-foreground animate-pulse">
                      Checking availability...
                    </span>
                  )}
                </div>

                {slotError && (
                  <p role="alert" className="mb-2 text-sm text-foreground">
                    Could not check availability. Select a date again to retry.
                  </p>
                )}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {standardSlots.map((time) => {
                    const isBooked = bookedSlots.includes(time) || !availableSlots.includes(time);
                    const isSelected = selectedTime === time;

                    return (
                      <button
                        key={time}
                        type="button"
                        aria-pressed={isSelected}
                        disabled={isBooked || loadingSlots || submitting}
                        onClick={() => setSelectedTime(time)}
                        className={`h-10 text-xs sm:text-sm rounded-md border transition relative flex items-center justify-center font-medium ${
                          isBooked
                            ? "opacity-40 line-through bg-muted/30 border-muted text-muted-foreground cursor-not-allowed"
                            : isSelected
                              ? "bg-primary text-primary-foreground border-primary shadow-sm"
                              : "hover:border-primary/60 hover:bg-muted/50 border-border text-foreground"
                        }`}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>

                {bookedSlots.length > 0 && (
                  <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-500" /> Strikethrough slots are already reserved for this date.
                  </p>
                )}
              </div>
            )}

            {/* 3. Client Contact Details */}
            {selectedDate && selectedTime && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="space-y-3 pt-2 border-t border-border"
              >
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                  3. Contact & Itinerary Details
                </Label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="inspection-name" className="text-xs text-muted-foreground flex items-center gap-1">
                      <User className="w-3 h-3" /> Full Name *
                    </Label>
                    <Input
                      id="inspection-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className="h-9 text-sm"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="inspection-phone" className="text-xs text-muted-foreground flex items-center gap-1">
                      <Phone className="w-3 h-3" /> Mobile Number *
                    </Label>
                    <Input
                      id="inspection-phone" type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="h-9 text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="inspection-email" className="text-xs text-muted-foreground flex items-center gap-1">
                    <Mail className="w-3 h-3" /> Email Address (Itinerary Destination) *
                  </Label>
                  <Input
                    id="inspection-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@investment.com"
                    className="h-9 text-sm"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="inspection-notes" className="text-xs text-muted-foreground">
                    Special Requests / Dietary / Chauffeur Notes (Optional)
                  </Label>
                  <Input
                    id="inspection-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Visiting with legal counsel"
                    className="h-9 text-sm"
                  />
                </div>
              </motion.div>
            )}

            {/* Actions */}
            <div className="flex flex-col-reverse sm:grid sm:grid-cols-[1fr_2fr] gap-3 pt-3 border-t border-border">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                className="min-w-0 w-full h-auto min-h-10 whitespace-normal px-2 sm:w-auto"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="min-w-0 w-full h-auto min-h-10 whitespace-normal px-2 sm:w-auto"
                disabled={
                  submitting || loadingSlots || slotError ||
                  !selectedDate ||
                  !selectedTime ||
                  !name.trim() ||
                  !email.trim() ||
                  !phone.trim()
                }
              >
                {submitting ? "Scheduling..." : "Confirm Private Inspection"}
              </Button>
            </div>
          </motion.form>
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
};
