import type {
  TenantFeatureConfigView,
  UpdateTenantFeatureConfigPayload,
} from "@/api/feature-tier-service";
import {
  BETTER_AUTH_FEATURES,
  type BetterAuthFeatureCategory,
  type BetterAuthFeatureDefinition,
} from "@/config/better-auth.config";

export const FEATURE_CATEGORY_ORDER: BetterAuthFeatureCategory[] = [
  "core",
  "authentication",
  "social",
  "authorization",
  "enterprise",
  "utility",
  "payments",
];

export interface ResolvedFeatureOption {
  label: string;
  value: string;
}

export interface ResolvedFeatureField {
  key: string;
  label: string;
  type: "string" | "number" | "boolean" | "select" | "secret";
  description?: string;
  placeholder?: string;
  options?: ResolvedFeatureOption[];
  defaultValue?: string | number | boolean;
  required?: boolean;
}

export interface FeatureCardStatusSummary {
  totalSecrets: number;
  configuredSecrets: number;
  requiredMissingSecretKeys: string[];
  requiredMissingParamKeys: string[];
  paramCount: number;
  missingDependencies: Array<{ code: string; name: string }>;
  needsSetup: boolean;
}

export type BuildFeaturePayloadResult =
  | { ok: true; payload: UpdateTenantFeatureConfigPayload }
  | { ok: false; fieldErrors: Record<string, string> };

const CATALOG_BY_CODE = new Map<string, BetterAuthFeatureDefinition>(
  BETTER_AUTH_FEATURES.map((entry) => [entry.id, entry]),
);

export function getFeatureCatalogMeta(
  featureCode: string,
): BetterAuthFeatureDefinition | undefined {
  return CATALOG_BY_CODE.get(featureCode);
}

function normalizeOptions(
  rawOptions:
    | Array<{ label: string; value: string | number | boolean } | string>
    | undefined,
  currentValue: string | number | boolean | undefined,
): ResolvedFeatureOption[] | undefined {
  if (!rawOptions || rawOptions.length === 0) return undefined;
  const normalized: ResolvedFeatureOption[] = rawOptions.map((opt) =>
    typeof opt === "string"
      ? { label: opt, value: opt }
      : { label: opt.label, value: String(opt.value) },
  );

  if (
    currentValue !== undefined &&
    currentValue !== null &&
    String(currentValue).trim() !== ""
  ) {
    const valStr = String(currentValue);
    if (!normalized.some((opt) => opt.value === valStr)) {
      normalized.push({ label: valStr, value: valStr });
    }
  }

  return normalized;
}

export function resolveFeatureFields(
  feature: TenantFeatureConfigView,
): ResolvedFeatureField[] {
  const catalogDef = getFeatureCatalogMeta(feature.featureCode);
  const catalogSchemaByKey = new Map(
    (catalogDef?.settingsSchema ?? []).map((s) => [s.key, s]),
  );

  return (feature.availableSetting ?? []).map((field) => {
    const catalogField = catalogSchemaByKey.get(field.key);
    const defaultValue =
      field.defaultValue ?? catalogDef?.defaultSettings[field.key];
    const currentValue = feature.settings?.[field.key];

    if (field.type === "secret") {
      return {
        key: field.key,
        label: catalogField?.label ?? field.label,
        type: "secret",
        description: catalogField?.description,
        placeholder: catalogField?.placeholder,
        defaultValue: undefined,
        required: field.required,
      };
    }

    const rawOptions =
      field.options && field.options.length > 0
        ? field.options
        : catalogField?.options;
    const options = normalizeOptions(
      rawOptions,
      currentValue ?? defaultValue,
    );

    let resolvedType: ResolvedFeatureField["type"];
    if (
      (field.type === "select" || catalogField?.type === "select") &&
      options &&
      options.length > 0
    ) {
      resolvedType = "select";
    } else if (field.type === "boolean") {
      resolvedType = "boolean";
    } else if (field.type === "number") {
      resolvedType = "number";
    } else {
      resolvedType = "string";
    }

    return {
      key: field.key,
      label: catalogField?.label ?? field.label,
      type: resolvedType,
      description: catalogField?.description,
      placeholder: catalogField?.placeholder,
      options,
      defaultValue,
      required: field.required,
    };
  });
}

export function buildInitialDraftSettings(
  feature: TenantFeatureConfigView,
  fields: ResolvedFeatureField[],
): Record<string, string | number | boolean> {
  const draft: Record<string, string | number | boolean> = {};
  for (const field of fields) {
    if (field.type === "secret") continue;
    const existing = feature.settings?.[field.key];
    if (existing !== undefined) {
      draft[field.key] = existing;
    } else if (field.defaultValue !== undefined) {
      draft[field.key] = field.defaultValue;
    } else {
      draft[field.key] = field.type === "boolean" ? false : "";
    }
  }
  return draft;
}

export function buildDefaultDraftSettings(
  fields: ResolvedFeatureField[],
): Record<string, string | number | boolean> {
  const draft: Record<string, string | number | boolean> = {};
  for (const field of fields) {
    if (field.type === "secret") continue;
    if (field.defaultValue !== undefined) {
      draft[field.key] = field.defaultValue;
    } else {
      draft[field.key] = field.type === "boolean" ? false : "";
    }
  }
  return draft;
}

export function summarizeFeatureCardStatus(
  feature: TenantFeatureConfigView,
  allFeatures: TenantFeatureConfigView[],
): FeatureCardStatusSummary {
  const fields = resolveFeatureFields(feature);
  const secretFields = fields.filter((f) => f.type === "secret");
  const paramFields = fields.filter((f) => f.type !== "secret");

  const totalSecrets = secretFields.length;
  const configuredSecrets = secretFields.filter((f) =>
    Boolean(feature.secretsConfigured?.[f.key]),
  ).length;

  const requiredMissingSecretKeys = secretFields
    .filter((f) => f.required !== false && !feature.secretsConfigured?.[f.key])
    .map((f) => f.key);

  const requiredMissingParamKeys = paramFields
    .filter((f) => {
      if (f.required !== true) return false;
      const effective = feature.settings?.[f.key] ?? f.defaultValue ?? "";
      return String(effective).trim() === "";
    })
    .map((f) => f.key);

  const featureByCode = new Map(allFeatures.map((item) => [item.featureCode, item]));
  const catalogDef = getFeatureCatalogMeta(feature.featureCode);
  const missingDependencies = (catalogDef?.dependencies ?? [])
    .map((depCode) => featureByCode.get(depCode))
    .filter((dep): dep is TenantFeatureConfigView => Boolean(dep && !dep.enabled))
    .map((dep) => ({ code: dep.featureCode, name: dep.name }));

  const needsSetup =
    feature.enabled &&
    (requiredMissingSecretKeys.length > 0 ||
      requiredMissingParamKeys.length > 0);

  return {
    totalSecrets,
    configuredSecrets,
    requiredMissingSecretKeys,
    requiredMissingParamKeys,
    paramCount: paramFields.length,
    missingDependencies,
    needsSetup,
  };
}

export function buildFeatureUpdatePayload(input: {
  feature: TenantFeatureConfigView;
  fields: ResolvedFeatureField[];
  enabled: boolean;
  draftSettings: Record<string, string | number | boolean>;
  draftSecrets: Record<string, string>;
  clearSecretKeys: string[];
}): BuildFeaturePayloadResult {
  const { feature, fields, enabled, draftSettings, draftSecrets, clearSecretKeys } =
    input;
  const fieldErrors: Record<string, string> = {};
  const cleanSettings: Record<string, string | number | boolean> = {};

  for (const field of fields) {
    if (field.type === "secret") continue;
    const rawVal = draftSettings[field.key];

    if (field.type === "number") {
      if (rawVal === "" || rawVal === undefined) {
        const existingNum = feature.settings?.[field.key];
        if (typeof existingNum === "number" && Number.isFinite(existingNum)) {
          cleanSettings[field.key] = existingNum;
        } else if (
          typeof field.defaultValue === "number" &&
          Number.isFinite(field.defaultValue)
        ) {
          cleanSettings[field.key] = field.defaultValue;
        } else if (field.required) {
          fieldErrors[field.key] = "Nilai angka wajib diisi.";
        }
      } else {
        const parsed = Number(rawVal);
        if (!Number.isFinite(parsed)) {
          fieldErrors[field.key] = "Harus berupa angka yang valid.";
        } else {
          cleanSettings[field.key] = parsed;
        }
      }
      continue;
    }

    if (field.type === "boolean") {
      cleanSettings[field.key] = Boolean(
        rawVal ?? field.defaultValue ?? false,
      );
      continue;
    }

    const strVal =
      rawVal !== undefined
        ? String(rawVal)
        : field.defaultValue !== undefined
          ? String(field.defaultValue)
          : "";
    cleanSettings[field.key] = strVal;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  const secretKeySet = new Set(
    fields.filter((f) => f.type === "secret").map((f) => f.key),
  );
  for (const key of secretKeySet) {
    delete cleanSettings[key];
  }

  const secretsToSend: Record<string, string> = {};
  for (const [key, val] of Object.entries(draftSecrets)) {
    if (!secretKeySet.has(key)) continue;
    const trimmed = val.trim();
    if (trimmed.length > 0) {
      secretsToSend[key] = trimmed;
    }
  }

  const safeClearKeys = clearSecretKeys.filter(
    (key) => secretKeySet.has(key) && !(key in secretsToSend),
  );

  return {
    ok: true,
    payload: {
      featureCode: feature.featureCode,
      enabled,
      settings: cleanSettings,
      ...(Object.keys(secretsToSend).length > 0
        ? { secrets: secretsToSend }
        : {}),
      ...(safeClearKeys.length > 0 ? { clearSecretKeys: safeClearKeys } : {}),
    },
  };
}
