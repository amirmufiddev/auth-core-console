import { type PaginatedResult } from "@/api/auth-service";
import {
  ApiRequestError,
  apiRequest,
  isExternalBackendConfigured,
} from "@/api/client";
import type { TenantFeatureConfigView } from "@/api/feature-tier-service";
import type { TenantShellMode } from "@/lib/console-shell";

export type TenantStatus = "active" | "suspended";

export type TenantBillingStatus =
  "active" | "trialing" | "past_due" | "suspended" | "manual_invoice";

export type BillingRecordStatus =
  "active" | "trialing" | "past_due" | "paid" | "manual_invoice" | "void";

export type PortalOAuthClientType =
  "oidc-confidential" | "oidc-public" | "mcp-client";

export interface TenantRecord {
  id: string;
  name: string;
  slug: string;
  ownerUserId: string;
  ownerName?: string | null;
  ownerEmail?: string | null;
  tierId: string;
  status: TenantStatus;
  billingStatus: TenantBillingStatus;
  configVersion: number;
  createdAt: string;
  updatedAt: string;
}

export type BillingCycle = "monthly" | "yearly";

export interface ChangePortalTenantPlanInput {
  tierId: string;
  billingCycle: BillingCycle;
  note?: string;
}

export interface ChangePortalTenantPlanResult {
  mode: "switched" | "contact_sales";
  tenant: TenantRecord;
  billingRecord: BillingRecord;
}

export interface BillingRecord {
  id: string;
  tenantId: string;
  tierId: string;
  status: BillingRecordStatus;
  amount: number;
  currency: string;
  periodStart: string;
  periodEnd: string;
  note: string | null;
  recordedBy: string | null;
  createdAt: string;
}

export interface PortalOAuthClientRecord {
  id: string;
  tenantId: string;
  clientId: string;
  name: string;
  type: PortalOAuthClientType;
  redirectUris: string[];
  scopes: string[];
  pkceRequired: boolean;
  active: boolean;
  createdAt: string;
  plainClientSecret?: string;
}

export interface PortalTenantApiKeyRecord {
  id: string;
  tenantId: string;
  name: string;
  prefix: string;
  keyPreview: string;
  ownerEmail: string;
  scopes: string[];
  rateLimitMax: number;
  rateLimitWindow: number;
  enabled: boolean;
  requestCount: number;
  lastUsedAt?: string;
  expiresAt?: string;
  createdAt: string;
  plainApiKey?: string;
}

export interface PortalTenantUserRecord {
  id: string;
  tenantId: string | null;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  role: string | null;
  banned: boolean;
  banReason: string | null;
  username: string | null;
  phoneNumber: string | null;
  twoFactorEnabled: boolean;
  lastLoginMethod: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PortalTenantOrgRecord {
  id: string;
  tenantId: string;
  name: string;
  slug: string | null;
  logo: string | null;
  createdAt: string;
}

export interface PortalBillingSummary {
  tenantId: string;
  tierId: string;
  billingStatus: TenantBillingStatus;
  items: BillingRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface TenantOverviewData {
  tenant: TenantRecord;
  quotas: {
    maxOAuthClients: number | null;
    apiKeyAllowed: boolean;
    apiKeyEnabled: boolean;
  };
  users: {
    total: number;
    verified: number;
    twoFactorEnabled: number;
    banned: number;
    authMethodDistribution: Array<{ method: string; count: number }>;
    recent: Array<{
      id: string;
      name: string;
      email: string;
      emailVerified: boolean;
      twoFactorEnabled: boolean;
      banned: boolean;
      lastLoginMethod: string | null;
      createdAt: string;
    }>;
  };
  sessions: {
    active: number;
    activeOAuthTokens: number;
    authEvents24h: number;
    activityTrend: Array<{
      date: string;
      signIns: number;
      tokensIssued: number;
    }>;
  };
  security: {
    passkeyCount: number;
    ssoProviderCount: number;
    verifiedSsoDomainCount: number;
  };
  organizations: {
    total: number;
    totalMembers: number;
    pendingInvitations: number;
    recent: Array<{
      id: string;
      name: string;
      slug: string | null;
      memberCount: number;
      createdAt: string;
    }>;
  };
  oauthClients: {
    total: number;
    active: number;
    pkceCount: number;
    recent: Array<{
      id: string;
      clientId: string;
      name: string;
      type: PortalOAuthClientType;
      active: boolean;
      pkceRequired: boolean;
      redirectUriCount: number;
      createdAt: string;
    }>;
  };
  apiKeys: {
    total: number;
    active: number;
    totalRequests: number;
    recent: Array<{
      id: string;
      name: string;
      prefix: string | null;
      enabled: boolean;
      requestCount: number;
      lastRequest: string | null;
      expiresAt: string | null;
      createdAt: string;
    }>;
  };
  features: {
    total: number;
    allowedInTier: number;
    enabled: number;
    missingSecretsCount: number;
    categories: Array<{
      category: string;
      total: number;
      allowedInTier: number;
      enabled: number;
      missingSecrets: number;
    }>;
    attentionFeatures: Array<{
      featureCode: string;
      name: string;
      missingSecretKeys: string[];
    }>;
  };
  rbac: {
    roleTemplateCount: number;
    permissionCount: number;
    resourceCount: number;
  };
  billing: {
    totalRecords: number;
    recentRecords: BillingRecord[];
  };
  auditLogs: {
    recent: Array<{
      id: string;
      action: string;
      category: string;
      severity: string;
      actorEmail: string | null;
      target: string | null;
      ipAddress: string | null;
      createdAt: string;
    }>;
  };
}

export interface TenantTierOption {
  id: string;
  name: string;
  description: string;
}

export const TENANT_TIER_OPTIONS: TenantTierOption[] = [
  {
    id: "tier_free",
    name: "Free",
    description: "Autentikasi inti & maksimal 1 OAuth client.",
  },
  {
    id: "tier_basic",
    name: "Basic",
    description: "2FA, magic link, email OTP, API key & social dasar.",
  },
  {
    id: "tier_business",
    name: "Business",
    description: "Semua social provider, passkey, SIWE & multi OAuth client.",
  },
  {
    id: "tier_enterprise",
    name: "Enterprise",
    description: "SSO, SCIM, MCP, Agent Auth & kapabilitas penuh.",
  },
];

export const FREE_TIER_ID = "tier_free";
export const FREE_TIER_MAX_OAUTH_CLIENTS = 1;

export const RESERVED_TENANT_SLUGS = new Set([
  "admin",
  "api",
  "app",
  "auth",
  "billing",
  "console",
  "dashboard",
  "docs",
  "health",
  "login",
  "mail",
  "oauth",
  "portal",
  "public",
  "root",
  "scim",
  "sso",
  "static",
  "status",
  "system",
  "tenant",
  "tenants",
  "www",
]);

const TENANT_SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/;
const DANGEROUS_URI_SCHEMES = new Set([
  "javascript:",
  "data:",
  "vbscript:",
  "file:",
  "blob:",
  "about:",
]);
const CUSTOM_SCHEME_REGEX = /^[a-z][a-z0-9+.-]*:$/;

export function isValidTenantSlug(rawSlug: string): boolean {
  const slug = rawSlug.trim().toLowerCase();
  return !RESERVED_TENANT_SLUGS.has(slug) && TENANT_SLUG_REGEX.test(slug);
}

export function slugifyTenantName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63);
}

export function isValidOAuthRedirectUri(uri: string): boolean {
  const trimmed = uri.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }
  const protocol = parsed.protocol.toLowerCase();
  if (DANGEROUS_URI_SCHEMES.has(protocol)) return false;
  if (protocol === "https:" || protocol === "http:") {
    return Boolean(parsed.hostname);
  }
  if (!CUSTOM_SCHEME_REGEX.test(protocol)) return false;
  return Boolean(parsed.host || (parsed.pathname && parsed.pathname !== "/"));
}

export function getTierLabel(tierId: string): string {
  return TENANT_TIER_OPTIONS.find((item) => item.id === tierId)?.name ?? tierId;
}

export function formatCurrency(amount: number, currency = "IDR"): string {
  const code = currency.toUpperCase() || "IDR";
  try {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: code,
      maximumFractionDigits: code === "IDR" ? 0 : 2,
    }).format(amount);
  } catch {
    return `${code} ${amount.toLocaleString("id-ID")}`;
  }
}

function buildQuery(
  params: Record<string, string | number | undefined>,
): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") {
      qs.set(k, String(v));
    }
  }
  const str = qs.toString();
  return str ? `?${str}` : "";
}

// --- Local Hybrid Mode Mock Store (used only when VITE_API_URL is unset) ---
const MOCK_TENANT_KEY = "tenauth-multitenant-mock-v1";

interface MockMultiTenantDb {
  tenants: TenantRecord[];
  billingRecords: BillingRecord[];
  oauthClients: PortalOAuthClientRecord[];
  tenantApiKeys?: PortalTenantApiKeyRecord[];
  tenantUsers?: PortalTenantUserRecord[];
  tenantOrgs?: PortalTenantOrgRecord[];
}

function createInitialMockDb(): MockMultiTenantDb {
  const now = Date.now();
  const iso = (offsetDays: number) =>
    new Date(now + offsetDays * 86400000).toISOString();

  return {
    tenants: [
      {
        id: "ten_acme_01",
        name: "Acme Corporation",
        slug: "acme-corp",
        ownerUserId: "usr_01",
        tierId: "tier_business",
        status: "active",
        billingStatus: "active",
        configVersion: 3,
        createdAt: iso(-45),
        updatedAt: iso(-2),
      },
      {
        id: "ten_nusantara_02",
        name: "Nusantara Fintech",
        slug: "nusantara-fin",
        ownerUserId: "usr_01",
        tierId: "tier_free",
        status: "active",
        billingStatus: "trialing",
        configVersion: 1,
        createdAt: iso(-12),
        updatedAt: iso(-12),
      },
      {
        id: "ten_sandbox_03",
        name: "Sandbox Retail Labs",
        slug: "sandbox-retail",
        ownerUserId: "usr_02",
        tierId: "tier_enterprise",
        status: "suspended",
        billingStatus: "past_due",
        configVersion: 4,
        createdAt: iso(-60),
        updatedAt: iso(-1),
      },
    ],
    billingRecords: [
      {
        id: "bil_01",
        tenantId: "ten_acme_01",
        tierId: "tier_business",
        status: "paid",
        amount: 499000,
        currency: "IDR",
        periodStart: iso(-30),
        periodEnd: iso(0),
        note: "Langganan Business bulanan",
        recordedBy: "usr_01",
        createdAt: iso(-30),
      },
      {
        id: "bil_02",
        tenantId: "ten_sandbox_03",
        tierId: "tier_enterprise",
        status: "past_due",
        amount: 2500000,
        currency: "IDR",
        periodStart: iso(-35),
        periodEnd: iso(-5),
        note: "Invoice enterprise menunggu pelunasan",
        recordedBy: "usr_01",
        createdAt: iso(-35),
      },
    ],
    oauthClients: [
      {
        id: "oa_ten_01",
        tenantId: "ten_acme_01",
        clientId: "acme_web_a1b2c3d4",
        name: "Acme Web Portal",
        type: "oidc-confidential",
        redirectUris: ["https://acme.example.com/callback"],
        scopes: ["openid", "profile", "email"],
        pkceRequired: true,
        active: true,
        createdAt: iso(-20),
      },
    ],
    tenantUsers: [
      {
        id: "usr_ten_acme_01",
        tenantId: "ten_acme_01",
        name: "Budi Santoso",
        email: "budi@acme.example.com",
        emailVerified: true,
        image: null,
        role: "admin",
        banned: false,
        banReason: null,
        username: "budi.s",
        phoneNumber: "+6281234567890",
        twoFactorEnabled: true,
        lastLoginMethod: "email",
        createdAt: iso(-18),
        updatedAt: iso(-1),
      },
      {
        id: "usr_ten_acme_02",
        tenantId: "ten_acme_01",
        name: "Siti Rahmawati",
        email: "siti@acme.example.com",
        emailVerified: true,
        image: null,
        role: "member",
        banned: false,
        banReason: null,
        username: "siti.r",
        phoneNumber: null,
        twoFactorEnabled: false,
        lastLoginMethod: "google",
        createdAt: iso(-10),
        updatedAt: iso(-2),
      },
      {
        id: "usr_ten_nusantara_01",
        tenantId: "ten_nusantara_02",
        name: "Andi Wijaya",
        email: "andi@nusantara.example.id",
        emailVerified: false,
        image: null,
        role: "member",
        banned: false,
        banReason: null,
        username: "andi.w",
        phoneNumber: null,
        twoFactorEnabled: false,
        lastLoginMethod: "email",
        createdAt: iso(-5),
        updatedAt: iso(-5),
      },
    ],
    tenantOrgs: [
      {
        id: "org_ten_acme_01",
        tenantId: "ten_acme_01",
        name: "Acme Engineering",
        slug: "acme-engineering",
        logo: null,
        createdAt: iso(-15),
      },
      {
        id: "org_ten_acme_02",
        tenantId: "ten_acme_01",
        name: "Acme Operations",
        slug: "acme-ops",
        logo: null,
        createdAt: iso(-8),
      },
      {
        id: "org_ten_nusantara_01",
        tenantId: "ten_nusantara_02",
        name: "Nusantara Core Team",
        slug: "nusantara-core",
        logo: null,
        createdAt: iso(-4),
      },
    ],
  };
}

function readMockTenantDb(): MockMultiTenantDb {
  if (typeof window === "undefined") return createInitialMockDb();
  try {
    const raw = window.localStorage.getItem(MOCK_TENANT_KEY);
    if (!raw) {
      const seed = createInitialMockDb();
      window.localStorage.setItem(MOCK_TENANT_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as MockMultiTenantDb;
  } catch {
    return createInitialMockDb();
  }
}

function writeMockTenantDb(db: MockMultiTenantDb): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MOCK_TENANT_KEY, JSON.stringify(db));
  } catch {
    // ignore storage errors
  }
}

function paginateMock<T>(
  list: T[],
  page = 0,
  pageSize = 10,
): PaginatedResult<T> {
  const safePage = Math.max(0, page);
  const safeSize = Math.min(100, Math.max(1, pageSize));
  const start = safePage * safeSize;
  return {
    items: list.slice(start, start + safeSize),
    total: list.length,
    page: safePage,
    pageSize: safeSize,
  };
}

const RECORD_STATUS_TO_TENANT_STATUS: Record<
  BillingRecordStatus,
  TenantBillingStatus | undefined
> = {
  paid: "active",
  active: "active",
  trialing: "trialing",
  past_due: "past_due",
  manual_invoice: "manual_invoice",
  void: undefined,
};

// ============================================================================
// Customer Portal API (/api/portal/tenants)
// ============================================================================

export async function listMyTenants(
  params: {
    page?: number;
    pageSize?: number;
    search?: string;
    status?: TenantStatus;
  } = {},
): Promise<PaginatedResult<TenantRecord>> {
  if (isExternalBackendConfigured()) {
    return apiRequest<PaginatedResult<TenantRecord>>(
      `/api/portal/tenants${buildQuery({
        page: params.page ?? 0,
        pageSize: params.pageSize ?? 10,
        search: params.search,
        status: params.status,
      })}`,
    );
  }

  const db = readMockTenantDb();
  let list = [...db.tenants];
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (t) =>
        t.name.toLowerCase().includes(q) || t.slug.toLowerCase().includes(q),
    );
  }
  if (params.status) {
    list = list.filter((t) => t.status === params.status);
  }
  return paginateMock(list, params.page, params.pageSize);
}

export async function getMyTenant(tenantId: string): Promise<TenantRecord> {
  if (isExternalBackendConfigured()) {
    return apiRequest<TenantRecord>(
      `/api/portal/tenants/${encodeURIComponent(tenantId)}`,
    );
  }

  const db = readMockTenantDb();
  const found = db.tenants.find((t) => t.id === tenantId);
  if (!found) throw new Error("Aplikasi tidak ditemukan.");
  return found;
}

const OVERVIEW_DAY_MS = 86_400_000;
const OVERVIEW_ACTIVITY_DAYS = 14;

/**
 * Summarizes tenant IAM feature configurations using the exact same missing-secret
 * rule as the backend: only active (`enabled === true`) features with unconfigured
 * required secrets (`type === 'secret' && required !== false`) are flagged.
 */
export function summarizeTenantFeatures(
  featureConfigs: TenantFeatureConfigView[],
): TenantOverviewData["features"] {
  const categoryMap = new Map<
    string,
    TenantOverviewData["features"]["categories"][number]
  >();
  const attentionFeatures: TenantOverviewData["features"]["attentionFeatures"] =
    [];
  let allowedInTier = 0;
  let enabled = 0;

  for (const feature of featureConfigs) {
    let categoryEntry = categoryMap.get(feature.category);
    if (!categoryEntry) {
      categoryEntry = {
        category: feature.category,
        total: 0,
        allowedInTier: 0,
        enabled: 0,
        missingSecrets: 0,
      };
      categoryMap.set(feature.category, categoryEntry);
    }

    categoryEntry.total += 1;
    if (feature.allowedInTier) {
      allowedInTier += 1;
      categoryEntry.allowedInTier += 1;
    }
    if (feature.enabled) {
      enabled += 1;
      categoryEntry.enabled += 1;
    }

    if (!feature.enabled) {
      continue;
    }

    const missingSecretKeys = (feature.availableSetting ?? [])
      .filter(
        (setting) =>
          setting.type === "secret" &&
          setting.required !== false &&
          !feature.secretsConfigured?.[setting.key],
      )
      .map((setting) => setting.key);

    if (missingSecretKeys.length > 0) {
      categoryEntry.missingSecrets += 1;
      attentionFeatures.push({
        featureCode: feature.featureCode,
        name: feature.name,
        missingSecretKeys,
      });
    }
  }

  return {
    total: featureConfigs.length,
    allowedInTier,
    enabled,
    missingSecretsCount: attentionFeatures.length,
    categories: Array.from(categoryMap.values()),
    attentionFeatures,
  };
}

function buildMockActivityTrend(
  nowMs: number,
  userCount: number,
  oauthClientCount: number,
): TenantOverviewData["sessions"]["activityTrend"] {
  return Array.from({ length: OVERVIEW_ACTIVITY_DAYS }, (_, idx) => {
    const dayStart = new Date(
      nowMs - (OVERVIEW_ACTIVITY_DAYS - 1 - idx) * OVERVIEW_DAY_MS,
    );
    dayStart.setUTCHours(0, 0, 0, 0);
    const wave = (idx % 4) + (idx >= 10 ? 1 : 0);
    return {
      date: dayStart.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        timeZone: "UTC",
      }),
      signIns: userCount > 0 ? userCount * wave : 0,
      tokensIssued: oauthClientCount > 0 ? oauthClientCount * (idx % 3) : 0,
    };
  });
}

function sortByCreatedAtDesc<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * Fetches aggregated overview metrics, quotas, feature readiness, and snapshots
 * for a tenant in either owner portal mode or operator support mode.
 */
export async function getTenantOverview(
  tenantId: string,
  mode: TenantShellMode,
): Promise<TenantOverviewData> {
  if (isExternalBackendConfigured()) {
    const path =
      mode === "support"
        ? `/api/admin/tenants/${encodeURIComponent(tenantId)}/overview`
        : `/api/portal/tenants/${encodeURIComponent(tenantId)}/overview`;
    return apiRequest<TenantOverviewData>(path);
  }

  const db = readMockTenantDb();
  const initialDb = createInitialMockDb();
  const tenant = db.tenants.find((t) => t.id === tenantId);
  if (!tenant) throw new Error("Aplikasi tidak ditemukan.");

  const { getPortalTenantFeatures } =
    await import("@/api/feature-tier-service");
  const featureConfigs = await getPortalTenantFeatures(tenantId);
  const apiKeyFeature = featureConfigs.find((f) => f.featureCode === "apiKey");

  const tenantUsers = sortByCreatedAtDesc(
    (db.tenantUsers ?? initialDb.tenantUsers ?? []).filter(
      (u) => u.tenantId === tenantId,
    ),
  );
  const tenantOrgs = sortByCreatedAtDesc(
    (db.tenantOrgs ?? initialDb.tenantOrgs ?? []).filter(
      (o) => o.tenantId === tenantId,
    ),
  );
  const oauthClients = sortByCreatedAtDesc(
    db.oauthClients.filter((c) => c.tenantId === tenantId),
  );
  const apiKeys = sortByCreatedAtDesc(
    (db.tenantApiKeys ?? []).filter((k) => k.tenantId === tenantId),
  );
  const billingRecords = sortByCreatedAtDesc(
    db.billingRecords.filter((r) => r.tenantId === tenantId),
  );

  const methodCounts = new Map<string, number>();
  for (const user of tenantUsers) {
    const method = (user.lastLoginMethod ?? "email").toUpperCase();
    methodCounts.set(method, (methodCounts.get(method) ?? 0) + 1);
  }
  const authMethodDistribution = Array.from(methodCounts.entries())
    .map(([method, count]) => ({ method, count }))
    .sort((a, b) => b.count - a.count);

  const verifiedUsers = tenantUsers.filter((u) => u.emailVerified).length;
  const activeOAuthClients = oauthClients.filter((c) => c.active).length;
  const nowMs = Date.now();

  const auditEvents: TenantOverviewData["auditLogs"]["recent"] = [];
  if (oauthClients[0]) {
    auditEvents.push({
      id: `aud_${tenant.id}_oauth`,
      action: "oauth.client.created",
      category: "oauth",
      severity: "info",
      actorEmail: tenantUsers[0]?.email ?? null,
      target: oauthClients[0].name,
      ipAddress: "127.0.0.1",
      createdAt: oauthClients[0].createdAt,
    });
  }
  if (tenantUsers[0]) {
    auditEvents.push({
      id: `aud_${tenant.id}_user`,
      action: "user.signed_in",
      category: "auth",
      severity: "info",
      actorEmail: tenantUsers[0].email,
      target: tenantUsers[0].email,
      ipAddress: "127.0.0.1",
      createdAt: tenantUsers[0].updatedAt,
    });
  }

  return {
    tenant,
    quotas: {
      maxOAuthClients:
        tenant.tierId === FREE_TIER_ID ? FREE_TIER_MAX_OAUTH_CLIENTS : null,
      apiKeyAllowed: apiKeyFeature?.allowedInTier ?? false,
      apiKeyEnabled: apiKeyFeature?.enabled ?? false,
    },
    users: {
      total: tenantUsers.length,
      verified: verifiedUsers,
      twoFactorEnabled: tenantUsers.filter((u) => u.twoFactorEnabled).length,
      banned: tenantUsers.filter((u) => u.banned).length,
      authMethodDistribution,
      recent: tenantUsers.slice(0, 5).map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        emailVerified: u.emailVerified,
        twoFactorEnabled: u.twoFactorEnabled,
        banned: u.banned,
        lastLoginMethod: u.lastLoginMethod,
        createdAt: u.createdAt,
      })),
    },
    sessions: {
      active: tenantUsers.length > 0 ? Math.max(1, verifiedUsers) : 0,
      activeOAuthTokens: activeOAuthClients,
      authEvents24h: tenantUsers.length * 2 + oauthClients.length,
      activityTrend: buildMockActivityTrend(
        nowMs,
        tenantUsers.length,
        oauthClients.length,
      ),
    },
    security: {
      passkeyCount: tenant.tierId === "tier_business" ? 1 : 0,
      ssoProviderCount: tenant.tierId === "tier_enterprise" ? 1 : 0,
      verifiedSsoDomainCount: 0,
    },
    organizations: {
      total: tenantOrgs.length,
      totalMembers:
        tenantOrgs.length > 0
          ? Math.max(tenantUsers.length, tenantOrgs.length)
          : 0,
      pendingInvitations: tenantOrgs.length > 0 ? 1 : 0,
      recent: tenantOrgs.slice(0, 5).map((o, idx) => ({
        id: o.id,
        name: o.name,
        slug: o.slug,
        memberCount: idx === 0 ? Math.max(1, tenantUsers.length) : 1,
        createdAt: o.createdAt,
      })),
    },
    oauthClients: {
      total: oauthClients.length,
      active: activeOAuthClients,
      pkceCount: oauthClients.filter((c) => c.pkceRequired).length,
      recent: oauthClients.slice(0, 5).map((c) => ({
        id: c.id,
        clientId: c.clientId,
        name: c.name,
        type: c.type,
        active: c.active,
        pkceRequired: c.pkceRequired,
        redirectUriCount: c.redirectUris.length,
        createdAt: c.createdAt,
      })),
    },
    apiKeys: {
      total: apiKeys.length,
      active: apiKeys.filter((k) => k.enabled).length,
      totalRequests: apiKeys.reduce((sum, k) => sum + k.requestCount, 0),
      recent: apiKeys.slice(0, 5).map((k) => ({
        id: k.id,
        name: k.name,
        prefix: k.prefix ?? null,
        enabled: k.enabled,
        requestCount: k.requestCount,
        lastRequest: k.lastUsedAt ?? null,
        expiresAt: k.expiresAt ?? null,
        createdAt: k.createdAt,
      })),
    },
    features: summarizeTenantFeatures(featureConfigs),
    rbac: {
      roleTemplateCount: tenantOrgs.length > 0 ? 2 : 0,
      permissionCount: 8,
      resourceCount: 3,
    },
    billing: {
      totalRecords: billingRecords.length,
      recentRecords: billingRecords.slice(0, 3),
    },
    auditLogs: {
      recent: auditEvents.slice(0, 6),
    },
  };
}

export async function createMyTenant(input: {
  name: string;
  slug: string;
}): Promise<TenantRecord> {
  if (isExternalBackendConfigured()) {
    return apiRequest<TenantRecord>("/api/portal/tenants", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  const db = readMockTenantDb();
  const slug = input.slug.trim().toLowerCase();
  if (!isValidTenantSlug(slug)) {
    throw new Error(
      `Slug aplikasi '${slug}' tidak valid atau termasuk reserved slug.`,
    );
  }
  if (db.tenants.some((t) => t.slug === slug)) {
    throw new Error(`Slug aplikasi '${slug}' sudah digunakan.`);
  }
  const now = new Date().toISOString();
  const created: TenantRecord = {
    id: `ten_${Date.now().toString(36)}`,
    name: input.name.trim(),
    slug,
    ownerUserId: "usr_01",
    tierId: FREE_TIER_ID,
    status: "active",
    billingStatus: "active",
    configVersion: 1,
    createdAt: now,
    updatedAt: now,
  };
  writeMockTenantDb({ ...db, tenants: [created, ...db.tenants] });
  return created;
}

export async function updateMyTenant(
  tenantId: string,
  input: { name: string },
): Promise<TenantRecord> {
  if (isExternalBackendConfigured()) {
    return apiRequest<TenantRecord>(
      `/api/portal/tenants/${encodeURIComponent(tenantId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ name: input.name }),
      },
    );
  }

  const db = readMockTenantDb();
  const idx = db.tenants.findIndex((t) => t.id === tenantId);
  if (idx === -1) throw new Error("Aplikasi tidak ditemukan.");
  const updated: TenantRecord = {
    ...db.tenants[idx],
    name: input.name.trim(),
    updatedAt: new Date().toISOString(),
  };
  const next = [...db.tenants];
  next[idx] = updated;
  writeMockTenantDb({ ...db, tenants: next });
  return updated;
}

export async function listTenantOAuthClients(
  tenantId: string,
  params: { page?: number; pageSize?: number; search?: string } = {},
): Promise<PaginatedResult<PortalOAuthClientRecord>> {
  if (isExternalBackendConfigured()) {
    return apiRequest<PaginatedResult<PortalOAuthClientRecord>>(
      `/api/portal/tenants/${encodeURIComponent(tenantId)}/oauth-clients${buildQuery(
        {
          page: params.page ?? 0,
          pageSize: params.pageSize ?? 10,
          search: params.search,
        },
      )}`,
    );
  }

  const db = readMockTenantDb();
  let list = db.oauthClients.filter((c) => c.tenantId === tenantId);
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.clientId.toLowerCase().includes(q),
    );
  }
  return paginateMock(list, params.page, params.pageSize);
}

export async function createTenantOAuthClient(
  tenantId: string,
  input: {
    name: string;
    type: PortalOAuthClientType;
    redirectUris: string[];
    scopes: string[];
    pkceRequired: boolean;
  },
): Promise<PortalOAuthClientRecord> {
  if (isExternalBackendConfigured()) {
    return apiRequest<PortalOAuthClientRecord>(
      `/api/portal/tenants/${encodeURIComponent(tenantId)}/oauth-clients`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );
  }

  const db = readMockTenantDb();
  const tenant = db.tenants.find((t) => t.id === tenantId);
  if (!tenant) throw new Error("Aplikasi tidak ditemukan.");
  const existingCount = db.oauthClients.filter(
    (c) => c.tenantId === tenantId,
  ).length;
  if (
    tenant.tierId === FREE_TIER_ID &&
    existingCount >= FREE_TIER_MAX_OAUTH_CLIENTS
  ) {
    throw new Error(
      "Tier Free hanya mengizinkan maksimal 1 OAuth client per aplikasi.",
    );
  }

  const slugPrefix = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  const plainClientSecret =
    input.type === "oidc-public"
      ? undefined
      : `ocs_${Math.random().toString(36).slice(2, 14)}${Math.random().toString(36).slice(2, 14)}`;

  const created: PortalOAuthClientRecord = {
    id: `oa_${Date.now().toString(36)}`,
    tenantId,
    clientId: `${slugPrefix || "client"}_${Math.random().toString(36).slice(2, 10)}`,
    name: input.name.trim(),
    type: input.type,
    redirectUris: input.redirectUris,
    scopes: input.scopes,
    pkceRequired: input.pkceRequired,
    active: true,
    createdAt: new Date().toISOString(),
  };

  writeMockTenantDb({
    ...db,
    oauthClients: [created, ...db.oauthClients],
  });

  return plainClientSecret ? { ...created, plainClientSecret } : created;
}

export async function listTenantApiKeys(
  tenantId: string,
  params: { page?: number; pageSize?: number; search?: string } = {},
): Promise<PaginatedResult<PortalTenantApiKeyRecord>> {
  if (isExternalBackendConfigured()) {
    return apiRequest<PaginatedResult<PortalTenantApiKeyRecord>>(
      `/api/portal/tenants/${encodeURIComponent(tenantId)}/api-keys${buildQuery(
        {
          page: params.page ?? 0,
          pageSize: params.pageSize ?? 10,
          search: params.search,
        },
      )}`,
    );
  }

  const db = readMockTenantDb();
  const tenant = db.tenants.find((t) => t.id === tenantId);
  if (!tenant) throw new Error("Aplikasi tidak ditemukan.");
  if (
    !["tier_basic", "tier_business", "tier_enterprise"].includes(tenant.tierId)
  ) {
    throw new Error("Fitur API Key tidak tersedia pada tier ini.");
  }
  let list = (db.tenantApiKeys ?? []).filter((k) => k.tenantId === tenantId);
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (k) =>
        k.name.toLowerCase().includes(q) ||
        k.prefix.toLowerCase().includes(q) ||
        k.ownerEmail.toLowerCase().includes(q),
    );
  }
  return paginateMock(list, params.page, params.pageSize);
}

export async function createTenantApiKey(
  tenantId: string,
  input: {
    name: string;
    scopes?: string[];
    rateLimitMax?: number;
    expiresAt?: string;
  },
): Promise<PortalTenantApiKeyRecord> {
  if (isExternalBackendConfigured()) {
    return apiRequest<PortalTenantApiKeyRecord>(
      `/api/portal/tenants/${encodeURIComponent(tenantId)}/api-keys`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );
  }

  const db = readMockTenantDb();
  const tenant = db.tenants.find((t) => t.id === tenantId);
  if (!tenant) throw new Error("Aplikasi tidak ditemukan.");
  if (
    !["tier_basic", "tier_business", "tier_enterprise"].includes(tenant.tierId)
  ) {
    throw new Error("Fitur API Key tidak tersedia pada tier ini.");
  }
  const plain = `ak_live_mock_${Math.random().toString(36).slice(2, 18)}`;
  const created: PortalTenantApiKeyRecord = {
    id: `key_${Date.now()}`,
    tenantId,
    name: input.name,
    prefix: "ak_live_",
    keyPreview: `${plain.slice(0, 12)}••••••`,
    ownerEmail: "owner@mock.local",
    scopes: input.scopes?.length ? input.scopes : ["sessions:verify"],
    rateLimitMax: input.rateLimitMax ?? 100,
    rateLimitWindow: 60,
    enabled: true,
    requestCount: 0,
    createdAt: new Date().toISOString(),
    plainApiKey: plain,
  };
  writeMockTenantDb({
    ...db,
    tenantApiKeys: [created, ...(db.tenantApiKeys ?? [])],
  });
  return created;
}

export async function deleteTenantApiKey(
  tenantId: string,
  keyId: string,
): Promise<void> {
  if (isExternalBackendConfigured()) {
    await apiRequest<void>(
      `/api/portal/tenants/${encodeURIComponent(tenantId)}/api-keys/${encodeURIComponent(keyId)}`,
      { method: "DELETE" },
    );
    return;
  }

  const db = readMockTenantDb();
  writeMockTenantDb({
    ...db,
    tenantApiKeys: (db.tenantApiKeys ?? []).filter(
      (k) => !(k.tenantId === tenantId && k.id === keyId),
    ),
  });
}

export async function deleteTenantOAuthClient(
  tenantId: string,
  clientId: string,
): Promise<void> {
  if (isExternalBackendConfigured()) {
    await apiRequest<void>(
      `/api/portal/tenants/${encodeURIComponent(tenantId)}/oauth-clients/${encodeURIComponent(clientId)}`,
      { method: "DELETE" },
    );
    return;
  }

  const db = readMockTenantDb();
  writeMockTenantDb({
    ...db,
    oauthClients: db.oauthClients.filter(
      (c) => !(c.tenantId === tenantId && c.id === clientId),
    ),
  });
}

export async function getMyTenantBilling(
  tenantId: string,
  params: {
    page?: number;
    pageSize?: number;
    status?: BillingRecordStatus;
  } = {},
): Promise<PortalBillingSummary> {
  if (isExternalBackendConfigured()) {
    return apiRequest<PortalBillingSummary>(
      `/api/portal/tenants/${encodeURIComponent(tenantId)}/billing${buildQuery({
        page: params.page ?? 0,
        pageSize: params.pageSize ?? 10,
        status: params.status,
      })}`,
    );
  }

  const db = readMockTenantDb();
  const tenant = db.tenants.find((t) => t.id === tenantId);
  if (!tenant) throw new Error("Aplikasi tidak ditemukan.");
  let records = db.billingRecords.filter((r) => r.tenantId === tenantId);
  if (params.status) {
    records = records.filter((r) => r.status === params.status);
  }
  const paged = paginateMock(records, params.page, params.pageSize);
  return {
    tenantId: tenant.id,
    tierId: tenant.tierId,
    billingStatus: tenant.billingStatus,
    ...paged,
  };
}

const MOCK_TIER_PRICING: Record<
  string,
  {
    name: string;
    monthlyPrice: number;
    yearlyPrice: number;
    currency: string;
    isCustomPrice: boolean;
    maxOAuthClients: number | null;
  }
> = {
  tier_free: {
    name: "Free",
    monthlyPrice: 0,
    yearlyPrice: 0,
    currency: "IDR",
    isCustomPrice: false,
    maxOAuthClients: 1,
  },
  tier_basic: {
    name: "Basic",
    monthlyPrice: 199000,
    yearlyPrice: 1910000,
    currency: "IDR",
    isCustomPrice: false,
    maxOAuthClients: null,
  },
  tier_business: {
    name: "Business",
    monthlyPrice: 499000,
    yearlyPrice: 4790000,
    currency: "IDR",
    isCustomPrice: false,
    maxOAuthClients: null,
  },
  tier_enterprise: {
    name: "Enterprise",
    monthlyPrice: 0,
    yearlyPrice: 0,
    currency: "IDR",
    isCustomPrice: true,
    maxOAuthClients: null,
  },
};

export async function changeMyTenantPlan(
  tenantId: string,
  input: ChangePortalTenantPlanInput,
): Promise<ChangePortalTenantPlanResult> {
  if (isExternalBackendConfigured()) {
    return apiRequest<ChangePortalTenantPlanResult>(
      `/api/portal/tenants/${encodeURIComponent(tenantId)}/billing/change-plan`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );
  }

  const db = readMockTenantDb();
  const tenant = db.tenants.find((t) => t.id === tenantId);
  if (!tenant)
    throw new ApiRequestError("Aplikasi tidak ditemukan.", 404, "NOT_FOUND");
  const targetTier = MOCK_TIER_PRICING[input.tierId];
  if (!targetTier) {
    throw new ApiRequestError(
      "Paket tier tidak ditemukan.",
      404,
      "TIER_NOT_FOUND",
    );
  }
  if (tenant.tierId === input.tierId) {
    throw new ApiRequestError(
      "Aplikasi sudah berada pada paket ini.",
      400,
      "SAME_TIER",
    );
  }

  const now = new Date();
  const durationDays = input.billingCycle === "yearly" ? 365 : 30;
  const periodStart = now.toISOString();
  const periodEnd = new Date(
    now.getTime() + durationDays * 86400000,
  ).toISOString();
  const trimmedNote = input.note?.trim();

  if (targetTier.isCustomPrice) {
    const billingRecord: BillingRecord = {
      id: `bil_${Date.now()}`,
      tenantId,
      tierId: input.tierId,
      status: "manual_invoice",
      amount: 0,
      currency: targetTier.currency,
      periodStart,
      periodEnd,
      note: trimmedNote || `Permintaan penawaran paket ${targetTier.name}`,
      recordedBy: tenant.ownerUserId,
      createdAt: periodStart,
    };
    writeMockTenantDb({
      ...db,
      billingRecords: [billingRecord, ...db.billingRecords],
    });
    return { mode: "contact_sales", tenant, billingRecord };
  }

  if (targetTier.maxOAuthClients !== null) {
    const clientCount = db.oauthClients.filter(
      (c) => c.tenantId === tenantId,
    ).length;
    if (clientCount > targetTier.maxOAuthClients) {
      throw new ApiRequestError(
        `Paket ${targetTier.name} maksimal mengizinkan ${targetTier.maxOAuthClients} OAuth client. Hapus kelebihan OAuth client terlebih dahulu.`,
        400,
        "OAUTH_CLIENT_QUOTA_EXCEEDED",
      );
    }
  }

  const amount =
    input.billingCycle === "yearly"
      ? targetTier.yearlyPrice
      : targetTier.monthlyPrice;
  const nextBillingStatus: TenantBillingStatus =
    amount === 0 ? "active" : "manual_invoice";
  const updatedTenant: TenantRecord = {
    ...tenant,
    tierId: input.tierId,
    billingStatus: nextBillingStatus,
    configVersion: tenant.configVersion + 1,
    updatedAt: periodStart,
  };
  const billingRecord: BillingRecord = {
    id: `bil_${Date.now()}`,
    tenantId,
    tierId: input.tierId,
    status: amount === 0 ? "active" : "manual_invoice",
    amount,
    currency: targetTier.currency,
    periodStart,
    periodEnd,
    note:
      trimmedNote ||
      `Perubahan paket ke ${targetTier.name} (${input.billingCycle === "yearly" ? "Tahunan" : "Bulanan"})`,
    recordedBy: tenant.ownerUserId,
    createdAt: periodStart,
  };

  writeMockTenantDb({
    ...db,
    tenants: db.tenants.map((t) => (t.id === tenantId ? updatedTenant : t)),
    billingRecords: [billingRecord, ...db.billingRecords],
  });

  return {
    mode: "switched",
    tenant: updatedTenant,
    billingRecord,
  };
}

export async function listTenantUsers(
  tenantId: string,
  params: { page?: number; pageSize?: number; search?: string } = {},
): Promise<PaginatedResult<PortalTenantUserRecord>> {
  if (isExternalBackendConfigured()) {
    return apiRequest<PaginatedResult<PortalTenantUserRecord>>(
      `/api/portal/tenants/${encodeURIComponent(tenantId)}/users${buildQuery({
        page: params.page ?? 0,
        pageSize: params.pageSize ?? 10,
        search: params.search,
      })}`,
    );
  }

  const db = readMockTenantDb();
  const seedUsers = db.tenantUsers ?? createInitialMockDb().tenantUsers ?? [];
  let list = seedUsers.filter((u) => u.tenantId === tenantId);
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.username?.toLowerCase().includes(q) ?? false),
    );
  }
  return paginateMock(list, params.page, params.pageSize);
}

export async function listTenantOrganizations(
  tenantId: string,
  params: { page?: number; pageSize?: number; search?: string } = {},
): Promise<PaginatedResult<PortalTenantOrgRecord>> {
  if (isExternalBackendConfigured()) {
    return apiRequest<PaginatedResult<PortalTenantOrgRecord>>(
      `/api/portal/tenants/${encodeURIComponent(tenantId)}/organizations${buildQuery(
        {
          page: params.page ?? 0,
          pageSize: params.pageSize ?? 10,
          search: params.search,
        },
      )}`,
    );
  }

  const db = readMockTenantDb();
  const seedOrgs = db.tenantOrgs ?? createInitialMockDb().tenantOrgs ?? [];
  let list = seedOrgs.filter((o) => o.tenantId === tenantId);
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        (o.slug?.toLowerCase().includes(q) ?? false),
    );
  }
  return paginateMock(list, params.page, params.pageSize);
}

export async function adminListTenantUsers(
  tenantId: string,
  params: { page?: number; pageSize?: number; search?: string } = {},
): Promise<PaginatedResult<PortalTenantUserRecord>> {
  if (isExternalBackendConfigured()) {
    return apiRequest<PaginatedResult<PortalTenantUserRecord>>(
      `/api/admin/tenants/${encodeURIComponent(tenantId)}/users${buildQuery({
        page: params.page ?? 0,
        pageSize: params.pageSize ?? 10,
        search: params.search,
      })}`,
    );
  }

  const db = readMockTenantDb();
  const seedUsers = db.tenantUsers ?? createInitialMockDb().tenantUsers ?? [];
  let list = seedUsers.filter((u) => u.tenantId === tenantId);
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.username?.toLowerCase().includes(q) ?? false),
    );
  }
  return paginateMock(list, params.page, params.pageSize);
}

// ============================================================================
// Operator Tenants API (/api/admin/tenants)
// ============================================================================

export async function adminGetTenant(tenantId: string): Promise<TenantRecord> {
  if (isExternalBackendConfigured()) {
    return apiRequest<TenantRecord>(
      `/api/admin/tenants/${encodeURIComponent(tenantId)}`,
    );
  }

  const db = readMockTenantDb();
  const found = db.tenants.find((t) => t.id === tenantId);
  if (!found) throw new Error("Aplikasi tidak ditemukan.");
  return found;
}

export async function adminListTenants(
  params: {
    page?: number;
    pageSize?: number;
    search?: string;
    status?: TenantStatus;
    tierId?: string;
  } = {},
): Promise<PaginatedResult<TenantRecord>> {
  if (isExternalBackendConfigured()) {
    return apiRequest<PaginatedResult<TenantRecord>>(
      `/api/admin/tenants${buildQuery({
        page: params.page ?? 0,
        pageSize: params.pageSize ?? 10,
        search: params.search,
        status: params.status,
        tierId: params.tierId,
      })}`,
    );
  }

  const db = readMockTenantDb();
  let list = [...db.tenants];
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (t) =>
        t.name.toLowerCase().includes(q) || t.slug.toLowerCase().includes(q),
    );
  }
  if (params.status) {
    list = list.filter((t) => t.status === params.status);
  }
  if (params.tierId) {
    list = list.filter((t) => t.tierId === params.tierId);
  }
  return paginateMock(list, params.page, params.pageSize);
}

export async function adminCreateTenant(input: {
  name: string;
  slug: string;
  ownerUserId: string;
  tierId?: string;
  billingStatus?: TenantBillingStatus;
}): Promise<TenantRecord> {
  if (isExternalBackendConfigured()) {
    return apiRequest<TenantRecord>("/api/admin/tenants", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  const db = readMockTenantDb();
  const slug = input.slug.trim().toLowerCase();
  if (!isValidTenantSlug(slug)) {
    throw new Error(`Slug aplikasi '${slug}' tidak valid.`);
  }
  if (db.tenants.some((t) => t.slug === slug)) {
    throw new Error(`Slug aplikasi '${slug}' sudah digunakan.`);
  }
  const now = new Date().toISOString();
  const created: TenantRecord = {
    id: `ten_${Date.now().toString(36)}`,
    name: input.name.trim(),
    slug,
    ownerUserId: input.ownerUserId.trim(),
    tierId: input.tierId || FREE_TIER_ID,
    status: "active",
    billingStatus: input.billingStatus ?? "active",
    configVersion: 1,
    createdAt: now,
    updatedAt: now,
  };
  writeMockTenantDb({ ...db, tenants: [created, ...db.tenants] });
  return created;
}

export async function adminUpdateTenantStatus(
  tenantId: string,
  status: TenantStatus,
): Promise<TenantRecord> {
  if (isExternalBackendConfigured()) {
    const action = status === "suspended" ? "suspend" : "activate";
    return apiRequest<TenantRecord>(
      `/api/admin/tenants/${encodeURIComponent(tenantId)}/${action}`,
      { method: "POST" },
    );
  }

  const db = readMockTenantDb();
  const idx = db.tenants.findIndex((t) => t.id === tenantId);
  if (idx === -1) throw new Error("Aplikasi tidak ditemukan.");
  const current = db.tenants[idx];
  const updated: TenantRecord = {
    ...current,
    status,
    configVersion:
      current.status !== status
        ? current.configVersion + 1
        : current.configVersion,
    updatedAt: new Date().toISOString(),
  };
  const next = [...db.tenants];
  next[idx] = updated;
  writeMockTenantDb({ ...db, tenants: next });
  return updated;
}

export async function adminUpdateTenantTier(
  tenantId: string,
  tierId: string,
): Promise<TenantRecord> {
  if (isExternalBackendConfigured()) {
    return apiRequest<TenantRecord>(
      `/api/admin/tenants/${encodeURIComponent(tenantId)}/tier`,
      {
        method: "PATCH",
        body: JSON.stringify({ tierId }),
      },
    );
  }

  const db = readMockTenantDb();
  const idx = db.tenants.findIndex((t) => t.id === tenantId);
  if (idx === -1) throw new Error("Aplikasi tidak ditemukan.");
  const current = db.tenants[idx];
  const updated: TenantRecord = {
    ...current,
    tierId,
    configVersion:
      current.tierId !== tierId
        ? current.configVersion + 1
        : current.configVersion,
    updatedAt: new Date().toISOString(),
  };
  const next = [...db.tenants];
  next[idx] = updated;
  writeMockTenantDb({ ...db, tenants: next });
  return updated;
}

// ============================================================================
// Operator Billing API (/api/admin/billing)
// ============================================================================

export async function adminListBillingRecords(
  params: {
    page?: number;
    pageSize?: number;
    tenantId?: string;
    tierId?: string;
    status?: BillingRecordStatus;
  } = {},
): Promise<PaginatedResult<BillingRecord>> {
  if (isExternalBackendConfigured()) {
    return apiRequest<PaginatedResult<BillingRecord>>(
      `/api/admin/billing${buildQuery({
        page: params.page ?? 0,
        pageSize: params.pageSize ?? 10,
        tenantId: params.tenantId,
        tierId: params.tierId,
        status: params.status,
      })}`,
    );
  }

  const db = readMockTenantDb();
  let list = [...db.billingRecords];
  if (params.tenantId) {
    list = list.filter((r) => r.tenantId === params.tenantId);
  }
  if (params.tierId) {
    list = list.filter((r) => r.tierId === params.tierId);
  }
  if (params.status) {
    list = list.filter((r) => r.status === params.status);
  }
  return paginateMock(list, params.page, params.pageSize);
}

export async function adminCreateBillingRecord(input: {
  tenantId: string;
  tierId: string;
  status: BillingRecordStatus;
  amount: number;
  currency?: string;
  periodStart: string;
  periodEnd: string;
  note?: string;
  tenantBillingStatus?: TenantBillingStatus;
}): Promise<BillingRecord> {
  if (isExternalBackendConfigured()) {
    return apiRequest<BillingRecord>("/api/admin/billing", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  const db = readMockTenantDb();
  const tenantIdx = db.tenants.findIndex((t) => t.id === input.tenantId);
  if (tenantIdx === -1) throw new Error("Aplikasi tidak ditemukan.");

  const created: BillingRecord = {
    id: `bil_${Date.now().toString(36)}`,
    tenantId: input.tenantId,
    tierId: input.tierId,
    status: input.status,
    amount: input.amount,
    currency: (input.currency?.trim() || "IDR").toUpperCase(),
    periodStart: input.periodStart,
    periodEnd: input.periodEnd,
    note: input.note?.trim() || null,
    recordedBy: "usr_01",
    createdAt: new Date().toISOString(),
  };

  const nextBillingStatus =
    input.tenantBillingStatus ?? RECORD_STATUS_TO_TENANT_STATUS[input.status];
  const nextTenants = [...db.tenants];
  if (nextBillingStatus) {
    nextTenants[tenantIdx] = {
      ...nextTenants[tenantIdx],
      billingStatus: nextBillingStatus,
      updatedAt: new Date().toISOString(),
    };
  }

  writeMockTenantDb({
    ...db,
    tenants: nextTenants,
    billingRecords: [created, ...db.billingRecords],
  });
  return created;
}
