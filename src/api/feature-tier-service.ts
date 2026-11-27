import { apiRequest, isExternalBackendConfigured } from "@/api/client";
import { TENANT_TIER_OPTIONS, getMyTenant } from "@/api/tenant-service";
import { BETTER_AUTH_FEATURES } from "@/config/better-auth.config";

export type AuthFeatureStatus = "active" | "disabled" | "coming_soon";

export interface AuthFeatureAvailableSetting {
  key: string;
  label: string;
  type: string;
  options?: Array<{ label: string; value: string | number | boolean } | string>;
  defaultValue?: string | number | boolean;
  required?: boolean;
}

export interface AdminFeatureRecord {
  id: string;
  code: string;
  name: string;
  description: string | null;
  category: string;
  packageName: string;
  status: AuthFeatureStatus;
  dependencies: string[];
  availableSetting: AuthFeatureAvailableSetting[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminTierRecord {
  id: string;
  code: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isDefault: boolean;
  monthlyPrice: number;
  yearlyPrice: number;
  currency: string;
  isPopular: boolean;
  isCustomPrice: boolean;
  maxOAuthClients: number | null;
  ctaLabel: string | null;
  featureIds: string[];
  featureCodes: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PublicPricingTier {
  code: string;
  tierId: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isDefault: boolean;
  monthlyPrice: number;
  yearlyPrice: number;
  currency: string;
  isPopular: boolean;
  isCustomPrice: boolean;
  maxOAuthClients: number | null;
  ctaLabel: string | null;
  featureCodes: string[];
}

export interface PublicPricingFeature {
  code: string;
  name: string;
  description: string | null;
  category: string;
  status: AuthFeatureStatus;
}

export interface PublicPricingCatalog {
  tiers: PublicPricingTier[];
  features: PublicPricingFeature[];
}

export interface UpdateTierPricingPayload {
  name?: string;
  description?: string | null;
  monthlyPrice?: number;
  yearlyPrice?: number;
  currency?: string;
  isPopular?: boolean;
  isCustomPrice?: boolean;
  maxOAuthClients?: number | null;
  ctaLabel?: string | null;
}

export interface TenantFeatureConfigView {
  featureId: string;
  featureCode: string;
  name: string;
  category: string;
  status: AuthFeatureStatus;
  allowedInTier: boolean;
  enabled: boolean;
  configuredEnabled: boolean;
  settings: Record<string, string | number | boolean>;
  availableSetting: AuthFeatureAvailableSetting[];
  secretsConfigured: Record<string, boolean>;
}

export interface UpdateTenantFeatureConfigPayload {
  featureCode: string;
  enabled: boolean;
  settings?: Record<string, string | number | boolean>;
  secrets?: Record<string, string | null | undefined>;
  clearSecretKeys?: string[];
}

// Local fallback state when VITE_API_URL is not configured
const localFeatures: AdminFeatureRecord[] = BETTER_AUTH_FEATURES.map((f) => ({
  id: f.id,
  code: f.id,
  name: f.name,
  description: f.description,
  category: f.category,
  packageName: f.packageName,
  status: "active",
  dependencies: f.dependencies ?? [],
  availableSetting: f.settingsSchema.map((s) => ({
    key: s.key,
    label: s.label,
    type: s.type,
    options: s.options,
    defaultValue: f.defaultSettings[s.key],
  })),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}));

const LOCAL_TIER_PRICING_DEFAULTS: Record<
  string,
  Pick<
    AdminTierRecord,
    | "monthlyPrice"
    | "yearlyPrice"
    | "currency"
    | "isPopular"
    | "isCustomPrice"
    | "maxOAuthClients"
    | "ctaLabel"
  >
> = {
  tier_free: {
    monthlyPrice: 0,
    yearlyPrice: 0,
    currency: "IDR",
    isPopular: false,
    isCustomPrice: false,
    maxOAuthClients: 1,
    ctaLabel: "Mulai Gratis",
  },
  tier_basic: {
    monthlyPrice: 199000,
    yearlyPrice: 1910000,
    currency: "IDR",
    isPopular: false,
    isCustomPrice: false,
    maxOAuthClients: null,
    ctaLabel: "Pilih Basic",
  },
  tier_business: {
    monthlyPrice: 499000,
    yearlyPrice: 4790000,
    currency: "IDR",
    isPopular: true,
    isCustomPrice: false,
    maxOAuthClients: null,
    ctaLabel: "Pilih Business",
  },
  tier_enterprise: {
    monthlyPrice: 0,
    yearlyPrice: 0,
    currency: "IDR",
    isPopular: false,
    isCustomPrice: true,
    maxOAuthClients: null,
    ctaLabel: "Hubungi Sales",
  },
};

const localTiers: AdminTierRecord[] = TENANT_TIER_OPTIONS.map((t, idx) => {
  const defaultCodes =
    t.id === "tier_free"
      ? ["emailAndPassword", "emailVerification", "sessionManagement", "rateLimit"]
      : t.id === "tier_basic"
        ? [
            "emailAndPassword",
            "emailVerification",
            "sessionManagement",
            "rateLimit",
            "twoFactor",
            "magicLink",
            "emailOTP",
            "apiKey",
            "socialGoogle",
            "socialGithub",
          ]
        : BETTER_AUTH_FEATURES.map((f) => f.id);
  const pricing = LOCAL_TIER_PRICING_DEFAULTS[t.id] ?? {
    monthlyPrice: 0,
    yearlyPrice: 0,
    currency: "IDR",
    isPopular: false,
    isCustomPrice: false,
    maxOAuthClients: null,
    ctaLabel: `Pilih ${t.name}`,
  };

  return {
    id: t.id,
    code: t.id.replace(/^tier_/, ""),
    name: t.name,
    description: t.description,
    sortOrder: idx,
    isDefault: t.id === "tier_free",
    ...pricing,
    featureIds: [...defaultCodes],
    featureCodes: [...defaultCodes],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
});

const localTenantConfigs = new Map<string, Map<string, TenantFeatureConfigView>>();

export async function adminListFeatures(): Promise<AdminFeatureRecord[]> {
  if (isExternalBackendConfigured()) {
    return apiRequest<AdminFeatureRecord[]>("/api/admin/features");
  }
  return [...localFeatures];
}

export async function adminUpdateFeatureStatus(
  featureId: string,
  status: AuthFeatureStatus,
): Promise<{ feature: AdminFeatureRecord; catalogVersion: number }> {
  if (isExternalBackendConfigured()) {
    return apiRequest<{ feature: AdminFeatureRecord; catalogVersion: number }>(
      `/api/admin/features/${encodeURIComponent(featureId)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      },
    );
  }
  const target = localFeatures.find(
    (f) => f.id === featureId || f.code === featureId,
  );
  if (!target) {
    throw new Error(`Feature '${featureId}' tidak ditemukan.`);
  }
  target.status = status;
  target.updatedAt = new Date().toISOString();
  return { feature: { ...target }, catalogVersion: Date.now() };
}

export async function adminListTiers(): Promise<AdminTierRecord[]> {
  if (isExternalBackendConfigured()) {
    return apiRequest<AdminTierRecord[]>("/api/admin/tiers");
  }
  return localTiers.map((t) => ({
    ...t,
    featureIds: [...t.featureIds],
    featureCodes: [...t.featureCodes],
  }));
}

export async function adminUpdateTierFeatures(
  tierId: string,
  features: string[],
): Promise<{ tierId: string; featureIds: string[]; catalogVersion: number }> {
  if (isExternalBackendConfigured()) {
    return apiRequest<{
      tierId: string;
      featureIds: string[];
      catalogVersion: number;
    }>(`/api/admin/tiers/${encodeURIComponent(tierId)}/features`, {
      method: "PUT",
      body: JSON.stringify({ features }),
    });
  }
  const tier = localTiers.find((t) => t.id === tierId);
  if (!tier) {
    throw new Error(`Tier '${tierId}' tidak ditemukan.`);
  }
  tier.featureIds = [...features];
  tier.featureCodes = [...features];
  tier.updatedAt = new Date().toISOString();
  return { tierId, featureIds: [...features], catalogVersion: Date.now() };
}

export async function adminUpdateTierPricing(
  tierId: string,
  payload: UpdateTierPricingPayload,
): Promise<{ tier: AdminTierRecord; catalogVersion: number }> {
  if (isExternalBackendConfigured()) {
    return apiRequest<{ tier: AdminTierRecord; catalogVersion: number }>(
      `/api/admin/tiers/${encodeURIComponent(tierId)}/pricing`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
    );
  }
  const tier = localTiers.find((t) => t.id === tierId);
  if (!tier) {
    throw new Error(`Tier '${tierId}' tidak ditemukan.`);
  }
  const now = new Date().toISOString();
  if (payload.isPopular === true) {
    for (const item of localTiers) {
      if (item.id !== tierId && item.isPopular) {
        item.isPopular = false;
        item.updatedAt = now;
      }
    }
  }
  if (payload.name !== undefined) tier.name = payload.name;
  if (payload.description !== undefined) tier.description = payload.description;
  if (payload.monthlyPrice !== undefined) tier.monthlyPrice = payload.monthlyPrice;
  if (payload.yearlyPrice !== undefined) tier.yearlyPrice = payload.yearlyPrice;
  if (payload.currency !== undefined) tier.currency = payload.currency;
  if (payload.isPopular !== undefined) tier.isPopular = payload.isPopular;
  if (payload.isCustomPrice !== undefined) tier.isCustomPrice = payload.isCustomPrice;
  if (payload.maxOAuthClients !== undefined) {
    tier.maxOAuthClients = payload.maxOAuthClients;
  }
  if (payload.ctaLabel !== undefined) tier.ctaLabel = payload.ctaLabel;
  tier.updatedAt = now;

  return {
    tier: {
      ...tier,
      featureIds: [...tier.featureIds],
      featureCodes: [...tier.featureCodes],
    },
    catalogVersion: Date.now(),
  };
}

export async function getPublicPricingPlans(): Promise<PublicPricingCatalog> {
  if (isExternalBackendConfigured()) {
    return apiRequest<PublicPricingCatalog>("/api/public/pricing-plans");
  }
  return {
    tiers: [...localTiers]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((t) => ({
        code: t.code,
        tierId: t.id,
        name: t.name,
        description: t.description,
        sortOrder: t.sortOrder,
        isDefault: t.isDefault,
        monthlyPrice: t.monthlyPrice,
        yearlyPrice: t.yearlyPrice,
        currency: t.currency,
        isPopular: t.isPopular,
        isCustomPrice: t.isCustomPrice,
        maxOAuthClients: t.maxOAuthClients,
        ctaLabel: t.ctaLabel,
        featureCodes: [...t.featureCodes],
      })),
    features: localFeatures.map((f) => ({
      code: f.code,
      name: f.name,
      description: f.description,
      category: f.category,
      status: f.status,
    })),
  };
}

export async function getPortalTenantFeatures(
  tenantId: string,
): Promise<TenantFeatureConfigView[]> {
  if (isExternalBackendConfigured()) {
    return apiRequest<TenantFeatureConfigView[]>(
      `/api/portal/tenants/${encodeURIComponent(tenantId)}/features`,
    );
  }
  let tenantTierId = "tier_free";
  try {
    const tenant = await getMyTenant(tenantId);
    tenantTierId = tenant.tierId;
  } catch {
    // fallback to default free tier when tenant record is unavailable
  }
  const activeTier =
    localTiers.find((t) => t.id === tenantTierId) ?? localTiers[0];

  let map = localTenantConfigs.get(tenantId);
  if (!map) {
    map = new Map();
    for (const f of localFeatures) {
      const allowed = activeTier.featureIds.includes(f.id);
      const secretsConfigured: Record<string, boolean> = {};
      const settings: Record<string, string | number | boolean> = {};
      for (const s of f.availableSetting) {
        if (s.type === "secret") {
          secretsConfigured[s.key] = false;
        } else if (s.defaultValue !== undefined) {
          settings[s.key] = s.defaultValue;
        }
      }
      map.set(f.code, {
        featureId: f.id,
        featureCode: f.code,
        name: f.name,
        category: f.category,
        status: f.status,
        allowedInTier: allowed,
        enabled: false,
        configuredEnabled: false,
        settings,
        availableSetting: f.availableSetting,
        secretsConfigured,
      });
    }
    localTenantConfigs.set(tenantId, map);
  } else {
    for (const [code, existing] of map.entries()) {
      const allowed = activeTier.featureIds.includes(existing.featureId);
      const featureDef = localFeatures.find((f) => f.id === existing.featureId);
      const currentStatus = featureDef?.status ?? existing.status;
      map.set(code, {
        ...existing,
        status: currentStatus,
        allowedInTier: allowed,
        enabled:
          allowed && currentStatus === "active"
            ? existing.configuredEnabled
            : false,
      });
    }
  }
  return Array.from(map.values());
}

export async function updatePortalTenantFeature(
  tenantId: string,
  payload: UpdateTenantFeatureConfigPayload,
): Promise<TenantFeatureConfigView> {
  if (isExternalBackendConfigured()) {
    return apiRequest<TenantFeatureConfigView>(
      `/api/portal/tenants/${encodeURIComponent(tenantId)}/features`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
    );
  }
  const list = await getPortalTenantFeatures(tenantId);
  const existing = list.find((item) => item.featureCode === payload.featureCode);
  if (!existing) {
    throw new Error(`Feature '${payload.featureCode}' tidak ditemukan.`);
  }
  const nextSecretsConfigured = { ...existing.secretsConfigured };
  if (payload.secrets) {
    for (const [k, v] of Object.entries(payload.secrets)) {
      if (typeof v === "string" && v.length > 0) {
        nextSecretsConfigured[k] = true;
      }
    }
  }
  if (payload.clearSecretKeys) {
    for (const k of payload.clearSecretKeys) {
      nextSecretsConfigured[k] = false;
    }
  }
  const updated: TenantFeatureConfigView = {
    ...existing,
    enabled: existing.allowedInTier && existing.status === "active" ? payload.enabled : false,
    configuredEnabled: payload.enabled,
    settings: {
      ...existing.settings,
      ...(payload.settings ?? {}),
    },
    secretsConfigured: nextSecretsConfigured,
  };
  localTenantConfigs.get(tenantId)?.set(payload.featureCode, updated);
  return updated;
}
