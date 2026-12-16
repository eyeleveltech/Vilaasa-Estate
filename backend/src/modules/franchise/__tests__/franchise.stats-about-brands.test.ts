import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FranchisePageSchema } from "../franchise.schema";

describe("Franchise stat boxes, mission quote, and brands strip schemas", () => {
  it("accepts statBoxes (up to 4), missionQuote, productsLine, and productBrands", () => {
    const res = FranchisePageSchema.safeParse({
      pageTitle: "Sample Franchise",
      statBoxes: [
        {
          id: "s1",
          value: "24%",
          label: "Minimum payout protection a year",
          note: "or 20% of gross operating revenue, whichever is higher",
          highlight: true,
        },
        { id: "s2", value: "25", label: "Months ROI" },
        { id: "s3", value: "₹75 L – 3 Cr", label: "Investment" },
      ],
      aboutSection: {
        heading: "About Sample Brand",
        intro: "Short summary.",
        missionQuote: "A welcoming sanctuary built for lasting quality.",
        bullets: ["Point one"],
      },
      productsServices: {
        heading: "Products & Services",
        groups: [{ id: "g1", title: "Core", items: ["Service A"] }],
        productsLine: "Internationally and nationally reputed ranges.",
        productBrands: ["Brand A", "L'Oréal", "Brand C"],
      },
    });
    assert.equal(res.success, true);
  });

  it("rejects more than 4 statBoxes", () => {
    const res = FranchisePageSchema.safeParse({
      pageTitle: "Too Many Stats",
      statBoxes: [
        { value: "1", label: "A" },
        { value: "2", label: "B" },
        { value: "3", label: "C" },
        { value: "4", label: "D" },
        { value: "5", label: "E" },
      ],
    });
    assert.equal(res.success, false);
  });

  it("remains backward compatible when new fields are omitted", () => {
    const res = FranchisePageSchema.safeParse({
      pageTitle: "Legacy Franchise",
      aboutSection: { heading: "About", bullets: ["Item"] },
      productsServices: { heading: "Services", groups: [] },
    });
    assert.equal(res.success, true);
  });
});
