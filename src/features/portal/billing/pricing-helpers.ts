import type { PublicPricingTier } from "@/api/feature-tier-service";
import { type BillingCycle, formatCurrency } from "@/api/tenant-service";

export type PlanTransitionKind =
  | "current"
  | "upgrade"
  | "downgrade"
  | "contact_sales"
  | "select";

export interface TierPriceLabel {
  primary: string;
  secondary: string;
  savingsPercent: number;
  unitLabel: string;
}

export function computeAnnualSavingsPercent(
  monthlyPrice: number,
  yearlyPrice: number,
): number {
  if (monthlyPrice <= 0 || yearlyPrice <= 0) return 0;
  const fullYearPrice = monthlyPrice * 12;
  if (yearlyPrice >= fullYearPrice) return 0;
  return Math.round(((fullYearPrice - yearlyPrice) / fullYearPrice) * 100);
}

export function computeMonthlyEquivalent(yearlyPrice: number): number {
  if (yearlyPrice <= 0) return 0;
  return Math.round(yearlyPrice / 12);
}

export function computePlanTransition(
  currentTierId: string | undefined,
  targetTier: Pick<PublicPricingTier, "tierId" | "sortOrder" | "isCustomPrice">,
  tiers: Array<Pick<PublicPricingTier, "tierId" | "sortOrder" | "isCustomPrice">>,
): PlanTransitionKind {
  if (currentTierId && currentTierId === targetTier.tierId) {
    return "current";
  }
  if (targetTier.isCustomPrice) {
    return "contact_sales";
  }
  if (!currentTierId) {
    return "select";
  }
  const current = tiers.find((tier) => tier.tierId === currentTierId);
  if (!current) {
    return "select";
  }
  if (targetTier.sortOrder > current.sortOrder) {
    return "upgrade";
  }
  if (targetTier.sortOrder < current.sortOrder) {
    return "downgrade";
  }
  return "select";
}

export function formatTierPriceLabel(
  tier: Pick<
    PublicPricingTier,
    "monthlyPrice" | "yearlyPrice" | "currency" | "isCustomPrice"
  >,
  cycle: BillingCycle,
): TierPriceLabel {
  const savingsPercent = computeAnnualSavingsPercent(
    tier.monthlyPrice,
    tier.yearlyPrice,
  );

  if (tier.isCustomPrice) {
    return {
      primary: "Kustom",
      secondary: "Penawaran khusus enterprise",
      savingsPercent: 0,
      unitLabel: "",
    };
  }

  const activeTotal = cycle === "yearly" ? tier.yearlyPrice : tier.monthlyPrice;
  if (activeTotal <= 0) {
    return {
      primary: "Gratis",
      secondary: "Selamanya · tanpa kartu kredit",
      savingsPercent,
      unitLabel: "",
    };
  }

  if (cycle === "yearly") {
    return {
      primary: formatCurrency(computeMonthlyEquivalent(tier.yearlyPrice), tier.currency),
      secondary: `Ditagih ${formatCurrency(tier.yearlyPrice, tier.currency)} / tahun`,
      savingsPercent,
      unitLabel: "/ bln",
    };
  }

  return {
    primary: formatCurrency(tier.monthlyPrice, tier.currency),
    secondary: "Ditagih per bulan",
    savingsPercent,
    unitLabel: "/ bln",
  };
}
