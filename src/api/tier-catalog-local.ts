export interface LocalTierRecord {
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

export interface CreateLocalTierInput {
  code: string;
  name: string;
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

export interface UpdateLocalTierPatch {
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
  featureIds?: string[];
  featureCodes?: string[];
}

const TIER_CODE_PATTERN = /^[a-z][a-z0-9_]{0,31}$/;

const FREE_TIER_FEATURES = [
  "emailAndPassword",
  "emailVerification",
  "sessionManagement",
  "rateLimit",
];

const BASIC_TIER_FEATURES = [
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
];

const FULL_TIER_FEATURES = [
  "emailAndPassword",
  "emailVerification",
  "accountLinking",
  "sessionManagement",
  "rateLimit",
  "twoFactor",
  "passkey",
  "magicLink",
  "emailOTP",
  "username",
  "phoneNumber",
  "anonymous",
  "oneTap",
  "siwe",
  "genericOAuth",
  "socialGoogle",
  "socialGithub",
  "socialMicrosoft",
  "socialApple",
  "socialDiscord",
  "socialGitlab",
  "socialSlack",
  "socialLinkedin",
  "socialTwitter",
  "socialFigma",
  "socialNotion",
  "socialLinear",
  "socialVercel",
  "admin",
  "organization",
  "apiKey",
  "agentAuth",
  "oauthProvider",
  "mcp",
  "deviceAuthorization",
  "sso",
  "scim",
  "bearer",
  "jwt",
  "multiSession",
  "captcha",
  "haveIBeenPwned",
  "lastLoginMethod",
  "oneTimeToken",
  "oauthProxy",
  "openAPI",
  "i18n",
  "auditLogs",
  "stripe",
  "polar",
  "autumn",
  "dodoPayments",
  "creem",
  "chargebee",
];

function cloneTier(tier: LocalTierRecord): LocalTierRecord {
  return {
    ...tier,
    featureIds: [...tier.featureIds],
    featureCodes: [...tier.featureCodes],
  };
}

function buildInitialTiers(): LocalTierRecord[] {
  const now = new Date().toISOString();
  const seed: Array<
    Pick<
      LocalTierRecord,
      | "id"
      | "code"
      | "name"
      | "description"
      | "sortOrder"
      | "isDefault"
      | "monthlyPrice"
      | "yearlyPrice"
      | "currency"
      | "isPopular"
      | "isCustomPrice"
      | "maxOAuthClients"
      | "ctaLabel"
      | "featureIds"
    >
  > = [
    {
      id: "tier_free",
      code: "free",
      name: "Free",
      description: "Autentikasi inti & maksimal 1 OAuth client.",
      sortOrder: 0,
      isDefault: true,
      monthlyPrice: 0,
      yearlyPrice: 0,
      currency: "IDR",
      isPopular: false,
      isCustomPrice: false,
      maxOAuthClients: 1,
      ctaLabel: "Mulai Gratis",
      featureIds: FREE_TIER_FEATURES,
    },
    {
      id: "tier_basic",
      code: "basic",
      name: "Basic",
      description: "2FA, magic link, email OTP, API key & social dasar.",
      sortOrder: 1,
      isDefault: false,
      monthlyPrice: 199000,
      yearlyPrice: 1910000,
      currency: "IDR",
      isPopular: false,
      isCustomPrice: false,
      maxOAuthClients: null,
      ctaLabel: "Pilih Basic",
      featureIds: BASIC_TIER_FEATURES,
    },
    {
      id: "tier_business",
      code: "business",
      name: "Business",
      description: "Semua social provider, passkey, SIWE & multi OAuth client.",
      sortOrder: 2,
      isDefault: false,
      monthlyPrice: 499000,
      yearlyPrice: 4790000,
      currency: "IDR",
      isPopular: true,
      isCustomPrice: false,
      maxOAuthClients: null,
      ctaLabel: "Pilih Business",
      featureIds: FULL_TIER_FEATURES,
    },
    {
      id: "tier_enterprise",
      code: "enterprise",
      name: "Enterprise",
      description: "SSO, SCIM, MCP, Agent Auth & kapabilitas penuh.",
      sortOrder: 3,
      isDefault: false,
      monthlyPrice: 0,
      yearlyPrice: 0,
      currency: "IDR",
      isPopular: false,
      isCustomPrice: true,
      maxOAuthClients: null,
      ctaLabel: "Hubungi Sales",
      featureIds: FULL_TIER_FEATURES,
    },
  ];

  return seed.map((row) => ({
    ...row,
    featureCodes: [...row.featureIds],
    createdAt: now,
    updatedAt: now,
  }));
}

let localTiers: LocalTierRecord[] = buildInitialTiers();

export function resetLocalTiersForTests(): void {
  localTiers = buildInitialTiers();
}

export function listLocalTiers(): LocalTierRecord[] {
  return localTiers.map(cloneTier);
}

function findTierIndex(tierId: string): number {
  return localTiers.findIndex((tier) => tier.id === tierId);
}

export function getLocalDefaultTierId(): string {
  const defaults = localTiers
    .filter((tier) => tier.isDefault)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  if (defaults.length === 0) {
    throw new Error("Tidak ada tier default.");
  }
  return defaults[0]!.id;
}

export function getLocalTierMaxOAuthClients(tierId: string): number | null {
  const tier = localTiers.find((item) => item.id === tierId);
  if (!tier) {
    throw new Error(`Tier '${tierId}' tidak ditemukan.`);
  }
  return tier.maxOAuthClients;
}

export function createLocalTier(input: CreateLocalTierInput): LocalTierRecord {
  const code = input.code.trim();
  if (!TIER_CODE_PATTERN.test(code)) {
    throw new Error(
      "Kode tier harus diawali huruf kecil dan hanya berisi huruf kecil, angka, atau garis bawah.",
    );
  }
  const tierId = `tier_${code}`;
  if (localTiers.some((tier) => tier.id === tierId || tier.code === code)) {
    throw new Error(`Kode tier '${code}' sudah dipakai.`);
  }

  const hasDefault = localTiers.some((tier) => tier.isDefault);
  const isDefault = input.isDefault === true || !hasDefault;
  const maxSort = localTiers.reduce(
    (max, tier) => (tier.sortOrder > max ? tier.sortOrder : max),
    -1,
  );
  const now = new Date().toISOString();
  const created: LocalTierRecord = {
    id: tierId,
    code,
    name: input.name.trim(),
    description: input.description?.trim() || null,
    sortOrder: input.sortOrder ?? maxSort + 1,
    isDefault,
    monthlyPrice: input.monthlyPrice ?? 0,
    yearlyPrice: input.yearlyPrice ?? 0,
    currency: input.currency?.trim().toUpperCase() || "IDR",
    isPopular: input.isPopular ?? false,
    isCustomPrice: input.isCustomPrice ?? false,
    maxOAuthClients: input.maxOAuthClients ?? null,
    ctaLabel: input.ctaLabel?.trim() || null,
    featureIds: [],
    featureCodes: [],
    createdAt: now,
    updatedAt: now,
  };

  if (isDefault) {
    for (const tier of localTiers) {
      if (tier.isDefault) {
        tier.isDefault = false;
        tier.updatedAt = now;
      }
    }
  }

  localTiers.push(created);
  return cloneTier(created);
}

export function updateLocalTier(
  tierId: string,
  patch: UpdateLocalTierPatch,
): LocalTierRecord {
  const index = findTierIndex(tierId);
  if (index < 0) {
    throw new Error(`Tier '${tierId}' tidak ditemukan.`);
  }
  const existing = localTiers[index]!;
  if (patch.isDefault === false && existing.isDefault) {
    throw new Error(
      `Tier ${existing.name} adalah satu-satunya paket default.`,
    );
  }

  const now = new Date().toISOString();
  if (patch.isDefault === true) {
    for (const tier of localTiers) {
      if (tier.id !== tierId && tier.isDefault) {
        tier.isDefault = false;
        tier.updatedAt = now;
      }
    }
  }

  if (patch.name !== undefined) existing.name = patch.name.trim();
  if (patch.description !== undefined) {
    existing.description = patch.description?.trim() || null;
  }
  if (patch.sortOrder !== undefined) existing.sortOrder = patch.sortOrder;
  if (patch.isDefault !== undefined) existing.isDefault = patch.isDefault;
  if (patch.monthlyPrice !== undefined) existing.monthlyPrice = patch.monthlyPrice;
  if (patch.yearlyPrice !== undefined) existing.yearlyPrice = patch.yearlyPrice;
  if (patch.currency !== undefined) {
    existing.currency = patch.currency.trim().toUpperCase() || "IDR";
  }
  if (patch.isPopular !== undefined) existing.isPopular = patch.isPopular;
  if (patch.isCustomPrice !== undefined) {
    existing.isCustomPrice = patch.isCustomPrice;
  }
  if (patch.maxOAuthClients !== undefined) {
    existing.maxOAuthClients = patch.maxOAuthClients;
  }
  if (patch.ctaLabel !== undefined) {
    existing.ctaLabel = patch.ctaLabel?.trim() || null;
  }
  if (patch.featureIds !== undefined) {
    existing.featureIds = [...patch.featureIds];
    existing.featureCodes =
      patch.featureCodes !== undefined
        ? [...patch.featureCodes]
        : [...patch.featureIds];
  } else if (patch.featureCodes !== undefined) {
    existing.featureCodes = [...patch.featureCodes];
    existing.featureIds = [...patch.featureCodes];
  }

  existing.updatedAt = now;
  return cloneTier(existing);
}

export function deleteLocalTier(tierId: string): void {
  const index = findTierIndex(tierId);
  if (index < 0) {
    throw new Error(`Tier '${tierId}' tidak ditemukan.`);
  }
  const existing = localTiers[index]!;
  if (existing.isDefault) {
    throw new Error(
      `Tier ${existing.name} adalah paket default dan tidak dapat dihapus.`,
    );
  }
  localTiers.splice(index, 1);
}