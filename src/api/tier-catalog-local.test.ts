import { beforeEach, describe, expect, it } from "bun:test";
import {
  createLocalTier,
  deleteLocalTier,
  getLocalDefaultTierId,
  getLocalTierMaxOAuthClients,
  listLocalTiers,
  resetLocalTiersForTests,
  updateLocalTier,
} from "./tier-catalog-local";

describe("local tier catalog", () => {
  beforeEach(() => {
    resetLocalTiersForTests();
  });

  it("creates tier_{code} with no features and keeps the previous default", () => {
    const created = createLocalTier({ code: "startup", name: "Startup" });
    expect(created.id).toBe("tier_startup");
    expect(created.featureIds).toEqual([]);
    expect(created.isDefault).toBe(false);
    expect(getLocalDefaultTierId()).toBe("tier_free");
  });

  it("moves the default flag onto the updated tier", () => {
    updateLocalTier("tier_basic", { isDefault: true });
    const tiers = listLocalTiers();
    expect(tiers.filter((tier) => tier.isDefault).map((tier) => tier.id)).toEqual([
      "tier_basic",
    ]);
  });

  it("rejects clearing the only default", () => {
    expect(() => updateLocalTier("tier_free", { isDefault: false })).toThrow(
      /default/i,
    );
  });

  it("allows two popular tiers", () => {
    updateLocalTier("tier_basic", { isPopular: true });
    const popular = listLocalTiers().filter((tier) => tier.isPopular);
    expect(popular.map((tier) => tier.id).sort()).toEqual([
      "tier_basic",
      "tier_business",
    ]);
  });

  it("rejects deleting the default tier and deletes an unused one", () => {
    expect(() => deleteLocalTier("tier_free")).toThrow(/default/i);
    deleteLocalTier("tier_enterprise");
    expect(listLocalTiers().some((tier) => tier.id === "tier_enterprise")).toBe(
      false,
    );
  });

  it("returns null quota for an unknown tier id", () => {
    expect(getLocalTierMaxOAuthClients("tier_missing")).toBeNull();
  });
});