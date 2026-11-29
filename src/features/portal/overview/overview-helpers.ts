import type { TenantOverviewData } from "@/api/tenant-service";

export type SetupChecklistItemStatus =
  | "complete"
  | "incomplete"
  | "optional_locked";

export interface SetupChecklistItem {
  id:
    | "tenant_active"
    | "oauth_client"
    | "iam_features"
    | "role_templates"
    | "api_keys";
  label: string;
  description: string;
  status: SetupChecklistItemStatus;
  href: string;
  badgeText?: string;
}

export interface SetupChecklistResult {
  items: SetupChecklistItem[];
  completedCount: number;
  totalRequiredCount: number;
  percent: number;
}

export interface SecurityPercentages {
  emailVerifiedPercent: number;
  twoFactorPercent: number;
}

/**
 * Computes the 5-step tenant setup readiness checklist and completion score.
 * When API Keys are not permitted by the tenant's tier (e.g. Free), step #5 is
 * marked `optional_locked` and excluded from the denominator so 4/4 = 100%.
 */
export function computeSetupChecklist(
  data: TenantOverviewData,
): SetupChecklistResult {
  const basePath = `/tenants/${data.tenant.id}`;

  const apiKeyItem: SetupChecklistItem = !data.quotas.apiKeyAllowed
    ? {
        id: "api_keys",
        label: "API key server",
        description:
          "Opsional pada tier Free. Upgrade paket ke Basic+ untuk akses API Key M2M.",
        status: "optional_locked",
        href: `${basePath}/billing`,
        badgeText: "Opsional · Tier Basic+",
      }
    : !data.quotas.apiKeyEnabled
      ? {
          id: "api_keys",
          label: "API key server",
          description:
            "Aktifkan fitur API Keys di pengaturan Fitur IAM terlebih dahulu.",
          status: "incomplete",
          href: `${basePath}/features`,
          badgeText: "Fitur Nonaktif",
        }
      : {
          id: "api_keys",
          label: "API key server",
          description:
            "Buat API key untuk integrasi server-to-server atau backend POS.",
          status: data.apiKeys.total > 0 ? "complete" : "incomplete",
          href: `${basePath}/api-keys`,
        };

  const items: SetupChecklistItem[] = [
    {
      id: "tenant_active",
      label: "Status aplikasi aktif",
      description:
        data.tenant.status === "active"
          ? "Aplikasi aktif dan siap melayani autentikasi pengguna."
          : "Aplikasi sedang disuspend. Hubungi operator untuk aktivasi ulang.",
      status: data.tenant.status === "active" ? "complete" : "incomplete",
      href: `${basePath}/settings`,
    },
    {
      id: "oauth_client",
      label: "Aplikasi OAuth terdaftar",
      description:
        "Daftarkan minimal satu OAuth client agar aplikasi pelanggan dapat login.",
      status: data.oauthClients.total > 0 ? "complete" : "incomplete",
      href: `${basePath}/oauth-clients`,
    },
    {
      id: "iam_features",
      label: "Fitur IAM aktif & secret lengkap",
      description:
        data.features.missingSecretsCount > 0
          ? `${data.features.missingSecretsCount} fitur aktif masih memerlukan secret wajib.`
          : "Aktifkan fitur autentikasi dan lengkapi seluruh secret wajib.",
      status:
        data.features.enabled > 0 && data.features.missingSecretsCount === 0
          ? "complete"
          : "incomplete",
      href: `${basePath}/features`,
    },
    {
      id: "role_templates",
      label: "Template role organisasi siap",
      description:
        "Siapkan template role RBAC untuk mengelola hak akses organisasi.",
      status: data.rbac.roleTemplateCount > 0 ? "complete" : "incomplete",
      href: `${basePath}/role-templates`,
    },
    apiKeyItem,
  ];

  const requiredItems = items.filter(
    (item) => item.status !== "optional_locked",
  );
  const totalRequiredCount = requiredItems.length;
  const completedCount = requiredItems.filter(
    (item) => item.status === "complete",
  ).length;
  const percent =
    totalRequiredCount === 0
      ? 0
      : Math.round((completedCount / totalRequiredCount) * 100);

  return {
    items,
    completedCount,
    totalRequiredCount,
    percent,
  };
}

function toSafePercent(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0;
  const raw = Math.round((numerator / denominator) * 100);
  return Math.min(100, Math.max(0, raw));
}

/**
 * Computes rounded user security posture percentages safely when total is 0.
 */
export function computeSecurityPercentages(
  data: TenantOverviewData,
): SecurityPercentages {
  return {
    emailVerifiedPercent: toSafePercent(data.users.verified, data.users.total),
    twoFactorPercent: toSafePercent(
      data.users.twoFactorEnabled,
      data.users.total,
    ),
  };
}
