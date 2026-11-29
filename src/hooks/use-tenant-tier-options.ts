import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPublicPricingPlans } from "@/api/feature-tier-service";
import { isExternalBackendConfigured } from "@/api/client";
import { getLocalDefaultTierId } from "@/api/tier-catalog-local";
import {
  type TenantTierOption,
  getTierLabel,
  listTenantTierOptions,
} from "@/api/tenant-service";

function pickDefaultTierId(
  tiers: Array<{
    tierId: string;
    isDefault: boolean;
    sortOrder: number;
    name: string;
  }>,
): string {
  const defaults = tiers
    .filter((tier) => tier.isDefault)
    .sort(
      (a, b) =>
        a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "id"),
    );
  if (defaults[0]) {
    return defaults[0].tierId;
  }
  const sorted = [...tiers].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "id"),
  );
  return sorted[0]?.tierId ?? getLocalDefaultTierId();
}

export function useTenantTierOptions(): {
  data: TenantTierOption[];
  isLoading: boolean;
} {
  const external = isExternalBackendConfigured();

  const pricingQuery = useQuery({
    queryKey: ["public-pricing-plans"],
    queryFn: getPublicPricingPlans,
    enabled: external,
  });

  const data = useMemo((): TenantTierOption[] => {
    if (!external) {
      return listTenantTierOptions();
    }
    const tiers = pricingQuery.data?.tiers ?? [];
    return [...tiers]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((tier) => ({
        id: tier.tierId,
        name: tier.name,
        description: tier.description ?? "",
      }));
  }, [external, pricingQuery.data?.tiers]);

  return {
    data,
    isLoading: external && pricingQuery.isLoading,
  };
}

export function useDefaultTenantTierId(): string {
  const external = isExternalBackendConfigured();

  const pricingQuery = useQuery({
    queryKey: ["public-pricing-plans"],
    queryFn: getPublicPricingPlans,
    enabled: external,
  });

  return useMemo(() => {
    if (!external) {
      return getLocalDefaultTierId();
    }
    const tiers = pricingQuery.data?.tiers ?? [];
    if (tiers.length === 0) {
      return getLocalDefaultTierId();
    }
    return pickDefaultTierId(tiers);
  }, [external, pricingQuery.data?.tiers]);
}

export function useTierLabel(tierId: string): string {
  const { data: options } = useTenantTierOptions();
  return getTierLabel(tierId, options);
}