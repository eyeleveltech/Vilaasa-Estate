import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FranchisePageSchema } from "../franchise.schema";

const withCard = (card: Record<string, unknown>) => ({
  pageTitle: "Test Franchise",
  operatingModels: {
    heading: "Business model",
    cards: [{ title: "Model", points: [], ...card }],
  },
});

describe("Operating model card extras (details on request)", () => {
  it("accepts tag, tone, details-on-request, CTA label/code and anchor", () => {
    const res = FranchisePageSchema.safeParse(
      withCard({
        body: "Shared on request.",
        tag: "Details on request",
        tagTone: "gold",
        detailsOnRequest: true,
        ctaLabel: "Request details",
        ctaInterest: "COCO",
        linkAnchor: "investment-structure",
      }),
    );
    assert.equal(res.success, true);
  });

  it("still accepts the legacy card shape (no new fields)", () => {
    const res = FranchiseLegacy();
    assert.equal(res, true);
  });

  it("rejects a lowercase or too-short model code, accepts empty", () => {
    assert.equal(
      FranchisePageSchema.safeParse(withCard({ ctaInterest: "fofo" })).success,
      false,
    );
    assert.equal(
      FranchisePageSchema.safeParse(withCard({ ctaInterest: "F" })).success,
      false,
    );
    assert.equal(
      FranchisePageSchema.safeParse(withCard({ ctaInterest: "" })).success,
      true,
    );
  });

  it("rejects an unknown tag tone", () => {
    assert.equal(
      FranchisePageSchema.safeParse(withCard({ tagTone: "red" })).success,
      false,
    );
  });
});

function FranchiseLegacy(): boolean {
  return FranchisePageSchema.safeParse({
    pageTitle: "Legacy",
    operatingModels: {
      cards: [{ badge: "Years 1-5", title: "FOCO", subtitle: "x", points: ["a"] }],
    },
  }).success;
}
