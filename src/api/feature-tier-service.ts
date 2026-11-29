import { apiRequest, isExternalBackendConfigured } from "@/api/client";
import { getMyTenant } from "@/api/tenant-service";
import {
  createLocalTier,
  deleteLocalTier,
  listLocalTiers,
  updateLocalTier,
  type CreateLocalTierInput,
} from "@/api/tier-catalog-local";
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
  sortOrder?: number;
  isDefault?: boolean;
  monthlyPrice?: number;
  yearlyPrice?: number;
  currency?: string;
  isPopular?: boolean;
  isCustomPrice?: boolean;
  maxOAuthClients?: number | null;
  ctaLabel?: string | null;
}

export type CreateTierPayload = CreateLocalTierInput;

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
  return listLocalTiers();
}

export async function adminCreateTier(
  payload: CreateTierPayload,
): Promise<{ tier: AdminTierRecord; catalogVersion: number }> {
  if (isExternalBackendConfigured()) {
    return apiRequest("/api/admin/tiers", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
  return { tier: createLocalTier(payload), catalogVersion: Date.now() };
}

export async function adminDeleteTier(
  tierId: string,
): Promise<{ deleted: true; tierId: string; catalogVersion: number }> {
  if (isExternalBackendConfigured()) {
    return apiRequest(`/api/admin/tiers/${encodeURIComponent(tierId)}`, {
      method: "DELETE",
    });
  }
  deleteLocalTier(tierId);
  return { deleted: true, tierId, catalogVersion: Date.now() };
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
  updateLocalTier(tierId, {
    featureIds: [...features],
    featureCodes: [...features],
  });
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
  const tier = updateLocalTier(tierId, payload);
  return { tier, catalogVersion: Date.now() };
}

export async function getPublicPricingPlans(): Promise<PublicPricingCatalog> {
  if (isExternalBackendConfigured()) {
    return apiRequest<PublicPricingCatalog>("/api/public/pricing-plans");
  }
  return {
    tiers: listLocalTiers()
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
  const tiers = listLocalTiers();
  const activeTier = tiers.find((t) => t.id === tenantTierId) ?? tiers[0];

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
