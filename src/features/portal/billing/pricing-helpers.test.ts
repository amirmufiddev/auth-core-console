import { describe, expect, it } from "bun:test";
import { getPublicPricingPlans } from "@/api/feature-tier-service";
import { changeMyTenantPlan } from "@/api/tenant-service";
import {
  computeAnnualSavingsPercent,
  computeMonthlyEquivalent,
  computePlanTransition,
  formatTierPriceLabel,
} from "./pricing-helpers";

const TIERS = [
  {
    tierId: "tier_free",
    sortOrder: 0,
    isCustomPrice: false,
    monthlyPrice: 0,
    yearlyPrice: 0,
    currency: "IDR",
  },
  {
    tierId: "tier_basic",
    sortOrder: 1,
    isCustomPrice: false,
    monthlyPrice: 199000,
    yearlyPrice: 1910000,
    currency: "IDR",
  },
  {
    tierId: "tier_business",
    sortOrder: 2,
    isCustomPrice: false,
    monthlyPrice: 499000,
    yearlyPrice: 4790000,
    currency: "IDR",
  },
  {
    tierId: "tier_enterprise",
    sortOrder: 3,
    isCustomPrice: true,
    monthlyPrice: 0,
    yearlyPrice: 0,
    currency: "IDR",
  },
];

describe("pricing-helpers", () => {
  it("computes annual savings percentage accurately", () => {
    expect(computeAnnualSavingsPercent(199000, 1910000)).toBe(20);
    expect(computeAnnualSavingsPercent(499000, 4790000)).toBe(20);
    expect(computeAnnualSavingsPercent(0, 0)).toBe(0);
    expect(computeAnnualSavingsPercent(100000, 1300000)).toBe(0);
  });

  it("computes monthly equivalent for yearly billing", () => {
    expect(computeMonthlyEquivalent(4790000)).toBe(399167);
    expect(computeMonthlyEquivalent(0)).toBe(0);
  });

  it("determines plan transition direction correctly", () => {
    expect(computePlanTransition("tier_basic", TIERS[1], TIERS)).toBe("current");
    expect(computePlanTransition("tier_basic", TIERS[2], TIERS)).toBe("upgrade");
    expect(computePlanTransition("tier_business", TIERS[1], TIERS)).toBe(
      "downgrade",
    );
    expect(computePlanTransition("tier_basic", TIERS[3], TIERS)).toBe(
      "contact_sales",
    );
    expect(computePlanTransition(undefined, TIERS[2], TIERS)).toBe("select");
  });

  it("formats free, paid, and custom tier prices across billing cycles", () => {
    expect(formatTierPriceLabel(TIERS[0], "monthly")).toEqual({
      primary: "Gratis",
      secondary: "Selamanya · tanpa kartu kredit",
      savingsPercent: 0,
      unitLabel: "",
    });
    expect(formatTierPriceLabel(TIERS[3], "yearly")).toEqual({
      primary: "Kustom",
      secondary: "Penawaran khusus enterprise",
      savingsPercent: 0,
      unitLabel: "",
    });
    const monthly = formatTierPriceLabel(TIERS[2], "monthly");
    expect(monthly.unitLabel).toBe("/ bln");
    expect(monthly.secondary).toBe("Ditagih per bulan");
    expect(monthly.savingsPercent).toBe(20);

    const yearly = formatTierPriceLabel(TIERS[2], "yearly");
    expect(yearly.unitLabel).toBe("/ bln");
    expect(yearly.secondary).toContain("/ tahun");
    expect(yearly.savingsPercent).toBe(20);
  });

  it("loads mock public pricing catalog and prevents same-tier plan change", async () => {
    const env = import.meta.env as Record<string, string | undefined>;
    const prevViteUrl = env.VITE_API_URL;
    env.VITE_API_URL = "";
    try {
      const catalog = await getPublicPricingPlans();
      expect(catalog.tiers).toHaveLength(4);
      expect(catalog.tiers.find((t) => t.isPopular)?.tierId).toBe("tier_business");
      expect(catalog.features.length).toBeGreaterThan(0);

      await expect(
        changeMyTenantPlan("ten_acme_01", {
          tierId: "tier_business",
          billingCycle: "monthly",
        }),
      ).rejects.toThrow("Aplikasi sudah berada pada paket ini.");
    } finally {
      if (prevViteUrl === undefined) {
        delete env.VITE_API_URL;
      } else {
        env.VITE_API_URL = prevViteUrl;
      }
    }
  });
});
