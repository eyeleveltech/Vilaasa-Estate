import { PanelDialog } from "@/components/PanelDialog";
import React, { useState } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  FileSpreadsheet,
  HelpCircle,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FranchiseFaqItem,
  parseBulkFaqs,
} from "../lib/franchisePageHelpers";

interface FranchiseFaqManagerProps {
  faqs: FranchiseFaqItem[];
  onChange: (next: FranchiseFaqItem[]) => void;
}

export const FranchiseFaqManager: React.FC<FranchiseFaqManagerProps> = ({
  faqs,
  onChange,
}) => {
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState("");

  const addFaq = () => {
    onChange([
      ...faqs,
      { id: `faq-${Date.now()}`, question: "", answer: "" },
    ]);
  };

  const updateFaq = (
    idx: number,
    field: "question" | "answer",
    val: string,
  ) => {
    const next = faqs.map((item, i) =>
      i === idx ? { ...item, [field]: val } : item,
    );
    onChange(next);
  };

  const removeFaq = (idx: number) => {
    onChange(faqs.filter((_, i) => i !== idx));
  };

  const moveFaq = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= faqs.length) return;
    const next = [...faqs];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  const previewParsed = bulkText.trim() ? parseBulkFaqs(bulkText) : [];

  const handleBulkImport = () => {
    if (previewParsed.length === 0) {
      toast.error(
        "Could not detect Q&A pairs. Format each item as 'Q: ...' followed by 'A: ...' on the next line.",
      );
      return;
    }
    onChange([...faqs, ...previewParsed]);
    toast.success(`Imported ${previewParsed.length} FAQ(s)!`);
    setBulkText("");
    setBulkOpen(false);
  };

  const extraCount = Math.max(0, faqs.length - 3);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/40 px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <HelpCircle className="h-4 w-4 text-primary shrink-0" />
          <span>
            <strong className="text-foreground">{faqs.length}</strong> FAQ(s) saved.{" "}
            {faqs.length > 3 ? (
              <>
                First <strong className="text-foreground">3</strong> display upfront +{" "}
                <strong className="text-primary">{extraCount}</strong> behind{" "}
                <em>"Show More"</em>.
              </>
            ) : (
              "First 3 FAQs display upfront; any additional FAQs go behind a 'Show More' toggle."
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setBulkOpen(true)}
            className="h-8 text-xs border-primary/40 text-primary hover:bg-primary/10"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 mr-1.5" />
            Bulk Paste FAQs
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={addFaq}
            className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add FAQ
          </Button>
        </div>
      </div>

      {faqs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/70 bg-background/30 py-8 px-4 text-center text-xs text-muted-foreground">
          No FAQs added yet. Use <strong>Add FAQ</strong> for one question or{" "}
          <strong>Bulk Paste FAQs</strong> to paste 25+ questions straight from your Word document.
        </div>
      ) : (
        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={faq.id || idx}
              className="rounded-xl border border-border/70 bg-background/50 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-primary/15 px-1.5 text-[11px] font-bold text-primary">
                    #{idx + 1}
                  </span>
                  {idx < 3 ? (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                      Shown Upfront
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground bg-muted/50 border border-border/60 px-2 py-0.5 rounded-full">
                      Behind "More"
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveFaq(idx, -1)}
                    disabled={idx === 0}
                    className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveFaq(idx, 1)}
                    disabled={idx === faqs.length - 1}
                    className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFaq(idx)}
                    className="p-1 text-muted-foreground hover:text-destructive"
                    title="Delete FAQ"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <Input
                value={faq.question}
                onChange={(e) => updateFaq(idx, "question", e.target.value)}
                placeholder="Question (e.g. What is the operating model?)"
                className="text-xs font-medium bg-background/80"
              />
              <textarea
                value={faq.answer}
                onChange={(e) => updateFaq(idx, "answer", e.target.value)}
                rows={2}
                placeholder="Answer..."
                className="w-full rounded-md border border-input bg-background/80 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
              />
            </div>
          ))}
        </div>
      )}

      {/* Bulk Paste Modal */}
      {bulkOpen && (
        <PanelDialog title="Import questions" onDismiss={() => setBulkOpen(false)}>
          <div className="w-full max-w-2xl rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Bulk Paste FAQs
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Paste questions and answers from Word or Google Docs (formatted as{" "}
                  <code>Q: ...</code> / <code>A: ...</code> or numbered{" "}
                  <code>1. Question</code> + answer line).
                </p>
              </div>
              <button aria-label="Close"
                type="button"
                onClick={() => setBulkOpen(false)}
                className="p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <textarea
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              rows={10}
              placeholder={`Q: What is the operating model?\nA: You own the outlet while the brand runs end-to-end daily operations.\n\nQ: What is the agreement tenure?\nA: The agreement is for 5 years and is renewable.`}
              className="w-full rounded-lg border border-border bg-background/70 p-3 text-xs font-mono text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
            />

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-muted-foreground">
                Detected:{" "}
                <strong className="text-primary">{previewParsed.length}</strong>{" "}
                FAQ pair(s)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setBulkOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleBulkImport}
                  disabled={previewParsed.length === 0}
                >
                  Import {previewParsed.length} FAQ(s)
                </Button>
              </div>
            </div>
          </div>
        </PanelDialog>
      )}
    </div>
  );
};
