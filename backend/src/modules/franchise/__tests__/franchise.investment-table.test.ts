import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FranchisePageSchema } from "../franchise.schema";

describe("InvestmentModule grouped and flat legacy schemas", () => {
  it("accepts the grouped layout with groups, mergedColumn, accent, and tierKey", () => {
    const res = FranchisePageSchema.safeParse({
      pageTitle: "Sample Grouped Table",
      investmentModule: {
        layout: "grouped",
        heading: "Investment structure",
        accent: "FOCO model",
        columns: [
          "Format",
          "Tier",
          "Investment min",
          "Investment max",
          "Area (sq ft)",
          "Min. payout protection monthly",
          "Min. payout protection annual",
          "Share of gross operating revenue",
        ],
        groups: [
          {
            label: "Salon",
            rows: [
              { tier: "T-1", cells: ["₹1 Cr", "₹1.5 Cr", "1,500+", "2.00%", "24%", "20%"] },
              { tier: "T-2", cells: ["₹75 L", "₹1 Cr", "1,500+", "2.00%", "24%", "20%"] },
            ],
          },
          {
            label: "Spa",
            rows: [
              { tier: "T-1", cells: ["₹1 Cr", "₹1.5 Cr", "2,000+", "2.00%", "24%", "20%"] },
              { tier: "T-2", cells: ["₹75 L", "₹1 Cr", "2,000+", "2.00%", "24%", "20%"] },
            ],
          },
          {
            label: "Spalon",
            rows: [
              { tier: "T-1", cells: ["₹2 Cr", "₹3 Cr", "3,500+", "2.00%", "24%", "20%"] },
              { tier: "T-2", cells: ["₹1.5 Cr", "₹2.5 Cr", "3,500+", "2.00%", "24%", "20%"] },
            ],
          },
        ],
        mergedColumn: {
          afterIndex: 6,
          top: "or",
          bottom: "whichever is higher",
        },
        tierKey: "T-1: Tier 1 city · T-2: Tier 2 city",
      },
    });

    assert.equal(res.success, true);
    if (res.success) {
      assert.equal(res.data.investmentModule?.layout, "grouped");
      assert.equal(res.data.investmentModule?.groups?.length, 3);
      assert.equal(res.data.investmentModule?.mergedColumn?.afterIndex, 6);
    }
  });

  it("still accepts the legacy flat investmentModule shape with default layout=flat", () => {
    const res = FranchisePageSchema.safeParse({
      pageTitle: "Legacy Flat Table",
      investmentModule: {
        heading: "Investment Structure",
        columns: ["Format", "Min", "Max"],
        rows: [
          ["Standard", "₹75 L", "₹1 Cr"],
          ["Flagship", "₹1.5 Cr", "₹2.5 Cr"],
        ],
      },
    });

    assert.equal(res.success, true);
    if (res.success) {
      assert.equal(res.data.investmentModule?.layout, "flat");
      assert.equal(res.data.investmentModule?.rows.length, 2);
    }
  });
});
