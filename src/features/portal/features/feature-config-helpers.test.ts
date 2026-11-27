import { describe, expect, it } from "bun:test";
import type { TenantFeatureConfigView } from "@/api/feature-tier-service";
import {
  buildFeatureUpdatePayload,
  buildInitialDraftSettings,
  resolveFeatureFields,
  summarizeFeatureCardStatus,
} from "./feature-config-helpers";

function createFeatureFixture(
  overrides: Partial<TenantFeatureConfigView> = {},
): TenantFeatureConfigView {
  return {
    featureId: "feat_1",
    featureCode: "rateLimit",
    name: "Rate Limiting",
    category: "core",
    status: "active",
    allowedInTier: true,
    enabled: true,
    configuredEnabled: true,
    settings: {
      window: 60,
      max: 100,
    },
    availableSetting: [
      { key: "window", label: "Window", type: "number", defaultValue: 60 },
      { key: "max", label: "Max", type: "number", defaultValue: 100 },
      {
        key: "storage",
        label: "Storage",
        type: "string",
        defaultValue: "secondary-storage",
      },
    ],
    secretsConfigured: {},
    ...overrides,
  };
}

describe("feature-config-helpers", () => {
  it("enriches catalog select options while keeping backend secret authority", () => {
    const rateLimit = createFeatureFixture();
    const rateLimitFields = resolveFeatureFields(rateLimit);
    const storageField = rateLimitFields.find((f) => f.key === "storage");
    expect(storageField?.type).toBe("select");
    expect(storageField?.label).toBe("Storage Backend");
    expect(storageField?.options?.map((o) => o.value)).toEqual([
      "memory",
      "database",
      "secondary-storage",
    ]);

    const socialGoogle = createFeatureFixture({
      featureId: "feat_google",
      featureCode: "socialGoogle",
      name: "Google OAuth",
      category: "social",
      settings: { clientId: "cid-1", prompt: "consent" },
      availableSetting: [
        { key: "clientId", label: "Client ID", type: "string", required: true },
        { key: "clientSecret", label: "Client Secret", type: "secret", required: true },
        { key: "prompt", label: "Prompt", type: "string", defaultValue: "select_account" },
      ],
      secretsConfigured: { clientSecret: false },
    });

    const googleFields = resolveFeatureFields(socialGoogle);
    expect(googleFields.find((f) => f.key === "clientSecret")?.type).toBe("secret");
    expect(googleFields.find((f) => f.key === "prompt")?.type).toBe("select");
    expect(googleFields.find((f) => f.key === "prompt")?.label).toBe("Consent Prompt");

    const jwtFeature = createFeatureFixture({
      featureId: "feat_jwt",
      featureCode: "jwt",
      name: "JWT & JWKS",
      category: "utility",
      settings: { algorithm: "RS256" },
      availableSetting: [
        { key: "expirationTime", label: "Expiration Time", type: "string" },
        { key: "algorithm", label: "Algorithm", type: "string" },
      ],
    });
    const jwtFields = resolveFeatureFields(jwtFeature);
    expect(jwtFields.find((f) => f.key === "algorithm")?.type).toBe("select");
    expect(jwtFields.find((f) => f.key === "algorithm")?.options?.length).toBe(3);
  });

  it("fills missing draft settings from defaults", () => {
    const rateLimit = createFeatureFixture();
    const fields = resolveFeatureFields(rateLimit);
    const draft = buildInitialDraftSettings(rateLimit, fields);
    expect(draft).toEqual({
      window: 60,
      max: 100,
      storage: "secondary-storage",
    });
  });

  it("summarizes optional vs required secrets and detects inactive dependencies", () => {
    const hibp = createFeatureFixture({
      featureId: "feat_hibp",
      featureCode: "haveIBeenPwned",
      name: "Have I Been Pwned",
      category: "utility",
      enabled: true,
      settings: {},
      availableSetting: [
        { key: "apiKey", label: "API Key", type: "secret", required: false },
      ],
      secretsConfigured: { apiKey: false },
    });

    const socialGoogle = createFeatureFixture({
      featureId: "feat_google",
      featureCode: "socialGoogle",
      name: "Google OAuth",
      category: "social",
      enabled: false,
      settings: { clientId: "" },
      availableSetting: [
        { key: "clientId", label: "Client ID", type: "string", required: true },
        { key: "clientSecret", label: "Client Secret", type: "secret", required: true },
      ],
      secretsConfigured: { clientSecret: false },
    });

    const oneTap = createFeatureFixture({
      featureId: "feat_onetap",
      featureCode: "oneTap",
      name: "Google One Tap",
      category: "authentication",
      enabled: true,
      settings: { clientId: "" },
      availableSetting: [
        { key: "clientId", label: "Client ID", type: "string" },
        { key: "disableSignup", label: "Disable Signup", type: "boolean" },
      ],
    });

    const all = [hibp, socialGoogle, oneTap];

    const hibpSummary = summarizeFeatureCardStatus(hibp, all);
    expect(hibpSummary.requiredMissingSecretKeys).toEqual([]);
    expect(hibpSummary.needsSetup).toBe(false);

    const googleActive = { ...socialGoogle, enabled: true };
    const googleSummary = summarizeFeatureCardStatus(googleActive, all);
    expect(googleSummary.requiredMissingSecretKeys).toEqual(["clientSecret"]);
    expect(googleSummary.requiredMissingParamKeys).toEqual(["clientId"]);
    expect(googleSummary.needsSetup).toBe(true);

    const oneTapSummary = summarizeFeatureCardStatus(oneTap, all);
    expect(oneTapSummary.missingDependencies).toEqual([
      { code: "socialGoogle", name: "Google OAuth" },
    ]);
  });

  it("validates numbers and strips secret collision from clearSecretKeys", () => {
    const feature = createFeatureFixture({
      featureCode: "socialGoogle",
      settings: { clientId: "old", prompt: "select_account" },
      availableSetting: [
        { key: "clientId", label: "Client ID", type: "string", required: true },
        { key: "clientSecret", label: "Client Secret", type: "secret", required: true },
        { key: "ttl", label: "TTL", type: "number", defaultValue: 300 },
      ],
      secretsConfigured: { clientSecret: true },
    });
    const fields = resolveFeatureFields(feature);

    const invalidResult = buildFeatureUpdatePayload({
      feature,
      fields,
      enabled: true,
      draftSettings: { clientId: "new", ttl: "abc" },
      draftSecrets: {},
      clearSecretKeys: [],
    });
    expect(invalidResult.ok).toBe(false);
    if (!invalidResult.ok) {
      expect(invalidResult.fieldErrors.ttl).toBeDefined();
    }

    const validResult = buildFeatureUpdatePayload({
      feature,
      fields,
      enabled: true,
      draftSettings: { clientId: "new-cid", ttl: "" },
      draftSecrets: { clientSecret: "  new-secret  " },
      clearSecretKeys: ["clientSecret"],
    });
    expect(validResult.ok).toBe(true);
    if (validResult.ok) {
      expect(validResult.payload.settings).toEqual({
        clientId: "new-cid",
        ttl: 300,
      });
      expect(validResult.payload.secrets).toEqual({
        clientSecret: "new-secret",
      });
      expect(validResult.payload.clearSecretKeys).toBeUndefined();
    }
  });
});
