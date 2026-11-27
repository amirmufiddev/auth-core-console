import { describe, expect, it } from "bun:test";
import {
  getTenantOverview,
  summarizeTenantFeatures,
  type TenantOverviewData,
} from "@/api/tenant-service";
import {
  computeSecurityPercentages,
  computeSetupChecklist,
} from "./overview-helpers";

function createOverviewFixture(
  overrides: Partial<TenantOverviewData> = {},
): TenantOverviewData {
  const base: TenantOverviewData = {
    tenant: {
      id: "ten_test_01",
      name: "Test Tenant",
      slug: "test-tenant",
      ownerUserId: "usr_01",
      tierId: "tier_free",
      status: "active",
      billingStatus: "active",
      configVersion: 1,
      createdAt: "2026-11-01T00:00:00.000Z",
      updatedAt: "2026-11-10T00:00:00.000Z",
    },
    quotas: {
      maxOAuthClients: 1,
      apiKeyAllowed: false,
      apiKeyEnabled: false,
    },
    users: {
      total: 10,
      verified: 8,
      twoFactorEnabled: 3,
      banned: 0,
      authMethodDistribution: [{ method: "EMAIL", count: 10 }],
      recent: [],
    },
    sessions: {
      active: 4,
      activeOAuthTokens: 2,
      authEvents24h: 12,
      activityTrend: [],
    },
    security: {
      passkeyCount: 1,
      ssoProviderCount: 0,
      verifiedSsoDomainCount: 0,
    },
    organizations: {
      total: 1,
      totalMembers: 5,
      pendingInvitations: 0,
      recent: [],
    },
    oauthClients: {
      total: 1,
      active: 1,
      pkceCount: 1,
      recent: [],
    },
    apiKeys: {
      total: 0,
      active: 0,
      totalRequests: 0,
      recent: [],
    },
    features: {
      total: 52,
      allowedInTier: 4,
      enabled: 2,
      missingSecretsCount: 0,
      categories: [],
      attentionFeatures: [],
    },
    rbac: {
      roleTemplateCount: 2,
      permissionCount: 8,
      resourceCount: 3,
    },
    billing: {
      totalRecords: 0,
      recentRecords: [],
    },
    auditLogs: {
      recent: [],
    },
  };

  return {
    ...base,
    ...overrides,
    tenant: { ...base.tenant, ...(overrides.tenant ?? {}) },
    quotas: { ...base.quotas, ...(overrides.quotas ?? {}) },
    users: { ...base.users, ...(overrides.users ?? {}) },
    sessions: { ...base.sessions, ...(overrides.sessions ?? {}) },
    security: { ...base.security, ...(overrides.security ?? {}) },
    organizations: {
      ...base.organizations,
      ...(overrides.organizations ?? {}),
    },
    oauthClients: { ...base.oauthClients, ...(overrides.oauthClients ?? {}) },
    apiKeys: { ...base.apiKeys, ...(overrides.apiKeys ?? {}) },
    features: { ...base.features, ...(overrides.features ?? {}) },
    rbac: { ...base.rbac, ...(overrides.rbac ?? {}) },
    billing: { ...base.billing, ...(overrides.billing ?? {}) },
    auditLogs: { ...base.auditLogs, ...(overrides.auditLogs ?? {}) },
  };
}

describe("overview helpers", () => {
  it("scores_4_of_4_ready_on_free_tier_when_core_steps_done", () => {
    const overview = createOverviewFixture();
    const checklist = computeSetupChecklist(overview);

    expect(checklist.completedCount).toBe(4);
    expect(checklist.totalRequiredCount).toBe(4);
    expect(checklist.percent).toBe(100);
    expect(checklist.items).toHaveLength(5);

    const apiKeyItem = checklist.items[4];
    expect(apiKeyItem.status).toBe("optional_locked");
    expect(apiKeyItem.href).toBe("/tenants/ten_test_01/billing");
  });

  it("scores_5_steps_on_paid_tier_and_links_disabled_api_key_to_features", () => {
    const overview = createOverviewFixture({
      tenant: {
        id: "ten_paid_01",
        name: "Paid Tenant",
        slug: "paid-tenant",
        ownerUserId: "usr_01",
        tierId: "tier_business",
        status: "active",
        billingStatus: "active",
        configVersion: 2,
        createdAt: "2026-11-01T00:00:00.000Z",
        updatedAt: "2026-11-10T00:00:00.000Z",
      },
      quotas: {
        maxOAuthClients: null,
        apiKeyAllowed: true,
        apiKeyEnabled: false,
      },
    });

    const checklist = computeSetupChecklist(overview);

    expect(checklist.totalRequiredCount).toBe(5);
    expect(checklist.completedCount).toBe(4);
    expect(checklist.percent).toBe(80);

    const apiKeyItem = checklist.items[4];
    expect(apiKeyItem.status).toBe("incomplete");
    expect(apiKeyItem.href).toBe("/tenants/ten_paid_01/features");
  });

  it("checks apiKeys.total > 0 and links to api-keys when apiKey is enabled", () => {
    const overview = createOverviewFixture({
      tenant: {
        id: "ten_paid_02",
        name: "Paid Tenant 2",
        slug: "paid-tenant-2",
        ownerUserId: "usr_01",
        tierId: "tier_business",
        status: "active",
        billingStatus: "active",
        configVersion: 2,
        createdAt: "2026-11-01T00:00:00.000Z",
        updatedAt: "2026-11-10T00:00:00.000Z",
      },
      quotas: {
        maxOAuthClients: null,
        apiKeyAllowed: true,
        apiKeyEnabled: true,
      },
      apiKeys: {
        total: 1,
        active: 1,
        totalRequests: 42,
        recent: [],
      },
    });

    const checklist = computeSetupChecklist(overview);

    expect(checklist.totalRequiredCount).toBe(5);
    expect(checklist.completedCount).toBe(5);
    expect(checklist.percent).toBe(100);

    const apiKeyItem = checklist.items[4];
    expect(apiKeyItem.status).toBe("complete");
    expect(apiKeyItem.href).toBe("/tenants/ten_paid_02/api-keys");
  });

  it("computes security percentages safely including zero-user tenants", () => {
    expect(computeSecurityPercentages(createOverviewFixture())).toEqual({
      emailVerifiedPercent: 80,
      twoFactorPercent: 30,
    });

    expect(
      computeSecurityPercentages(
        createOverviewFixture({
          users: {
            total: 0,
            verified: 0,
            twoFactorEnabled: 0,
            banned: 0,
            authMethodDistribution: [],
            recent: [],
          },
        }),
      ),
    ).toEqual({
      emailVerifiedPercent: 0,
      twoFactorPercent: 0,
    });
  });

  it("mock_getTenantOverview_excludes_optional_secrets_and_computes_14_days", async () => {
    const prevViteApiUrl = import.meta.env.VITE_API_URL;
    const prevProcessApiUrl = process.env.VITE_API_URL;
    import.meta.env.VITE_API_URL = "";
    delete process.env.VITE_API_URL;

    try {
      const overview = await getTenantOverview("ten_nusantara_02", "owner");

      expect(overview.tenant.id).toBe("ten_nusantara_02");
      expect(overview.sessions.activityTrend).toHaveLength(14);
      expect(overview.quotas.maxOAuthClients).toBe(1);
      expect(overview.quotas.apiKeyAllowed).toBe(false);
      expect(overview.features.missingSecretsCount).toBe(0);
    } finally {
      if (prevViteApiUrl !== undefined) {
        import.meta.env.VITE_API_URL = prevViteApiUrl;
      } else {
        delete import.meta.env.VITE_API_URL;
      }
      if (prevProcessApiUrl !== undefined) {
        process.env.VITE_API_URL = prevProcessApiUrl;
      }
    }

    const summary = summarizeTenantFeatures([
      {
        featureId: "hibp",
        featureCode: "haveIBeenPwned",
        name: "Have I Been Pwned",
        category: "utility",
        status: "active",
        allowedInTier: true,
        enabled: true,
        configuredEnabled: true,
        settings: {},
        availableSetting: [
          { key: "apiKey", label: "API Key", type: "secret", required: false },
        ],
        secretsConfigured: { apiKey: false },
      },
      {
        featureId: "google",
        featureCode: "socialGoogle",
        name: "Google",
        category: "social",
        status: "active",
        allowedInTier: false,
        enabled: false,
        configuredEnabled: true,
        settings: {},
        availableSetting: [
          { key: "clientSecret", label: "Client Secret", type: "secret" },
        ],
        secretsConfigured: { clientSecret: false },
      },
      {
        featureId: "github",
        featureCode: "socialGithub",
        name: "GitHub",
        category: "social",
        status: "active",
        allowedInTier: true,
        enabled: true,
        configuredEnabled: true,
        settings: {},
        availableSetting: [
          { key: "clientSecret", label: "Client Secret", type: "secret" },
        ],
        secretsConfigured: { clientSecret: false },
      },
    ]);

    expect(summary.missingSecretsCount).toBe(1);
    expect(summary.attentionFeatures).toEqual([
      {
        featureCode: "socialGithub",
        name: "GitHub",
        missingSecretKeys: ["clientSecret"],
      },
    ]);
  });
});
