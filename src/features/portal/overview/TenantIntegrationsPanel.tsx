import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  AppWindow,
  ArrowUpRight,
  KeyRound,
  Layers,
  Lock,
  ShieldAlert,
} from "lucide-react";
import type {
  PortalOAuthClientType,
  TenantOverviewData,
} from "@/api/tenant-service";
import {
  FEATURE_CATEGORY_META,
  type BetterAuthFeatureCategory,
} from "@/config/better-auth.config";
import { formatDate } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const CATEGORY_PILL_STYLES: string[] = [
  "bg-chart-1/12 text-chart-1 border border-chart-1/20",
  "bg-chart-2/12 text-chart-2 border border-chart-2/20",
  "bg-chart-3/12 text-chart-3 border border-chart-3/20",
  "bg-chart-4/12 text-chart-4 border border-chart-4/20",
  "bg-chart-5/12 text-chart-5 border border-chart-5/20",
  "bg-chart-6/12 text-chart-6 border border-chart-6/20",
];

const OAUTH_TYPE_LABEL: Record<PortalOAuthClientType, string> = {
  "oidc-confidential": "Confidential",
  "oidc-public": "Public",
  "mcp-client": "MCP Client",
};

function getCategoryLabel(category: string): string {
  const meta =
    FEATURE_CATEGORY_META[category as BetterAuthFeatureCategory] ?? undefined;
  if (meta) return meta.label;
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export function TenantIntegrationsPanel({
  overview,
}: {
  overview: TenantOverviewData;
}) {
  const tenantId = overview.tenant.id;
  const categories = overview.features.categories;
  const attentionFeatures = overview.features.attentionFeatures;
  const recentOAuthClients = overview.oauthClients.recent.slice(0, 5);
  const recentApiKeys = overview.apiKeys.recent.slice(0, 5);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: IAM Features by category */}
      <Card className="lg:col-span-5">
        <CardHeader className="mb-0 flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Layers className="h-4 w-4 text-primary" />
              Kesiapan Fitur IAM
            </CardTitle>
            <CardDescription>
              {overview.features.enabled}/{overview.features.allowedInTier} fitur
              aktif pada paket saat ini.
            </CardDescription>
          </div>
          <Button size="sm" variant="soft" color="tertiary" asChild>
            <Link to="/tenants/$tenantId/features" params={{ tenantId }}>
              Kelola
              <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3 pt-5">
          {overview.features.missingSecretsCount > 0 && (
            <Alert color="warning" variant="soft" className="items-start">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <div className="min-w-0 flex-1 space-y-1.5">
                <AlertTitle className="mb-0 text-xs font-semibold">
                  {overview.features.missingSecretsCount} fitur aktif perlu
                  konfigurasi secret
                </AlertTitle>
                <AlertDescription className="space-y-1 text-xs">
                  <ul className="space-y-0.5">
                    {attentionFeatures.slice(0, 3).map((feat) => (
                      <li key={feat.featureCode} className="truncate">
                        <span className="font-semibold">{feat.name}</span>:{" "}
                        <span className="font-mono text-[11px]">
                          {feat.missingSecretKeys.join(", ")}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {attentionFeatures.length > 3 && (
                    <p className="text-[11px] opacity-85">
                      +{attentionFeatures.length - 3} fitur lainnya belum
                      lengkap.
                    </p>
                  )}
                </AlertDescription>
                <div>
                  <Button
                    size="xs"
                    variant="outline"
                    color="warning"
                    className="h-7 px-2.5 text-xs"
                    asChild
                  >
                    <Link
                      to="/tenants/$tenantId/features"
                      params={{ tenantId }}
                    >
                      Lengkapi Secret
                      <ArrowUpRight className="ml-1 h-3 w-3" />
                    </Link>
                  </Button>
                </div>
              </div>
            </Alert>
          )}

          {categories.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-surface-subtle/50 p-6 text-center text-xs text-muted-foreground">
              Belum ada data kategori fitur IAM untuk aplikasi ini.
            </div>
          ) : (
            <div className="space-y-2.5">
              {categories.map((cat, idx) => {
                const percent =
                  cat.allowedInTier > 0
                    ? Math.min(
                        100,
                        Math.round((cat.enabled / cat.allowedInTier) * 100),
                      )
                    : 0;

                return (
                  <div
                    key={cat.category}
                    className="space-y-2 rounded-lg border border-border/70 bg-surface-subtle/75 p-3 transition-colors hover:bg-surface-subtle"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ${
                            CATEGORY_PILL_STYLES[
                              idx % CATEGORY_PILL_STYLES.length
                            ]
                          }`}
                        >
                          {getCategoryLabel(cat.category)}
                        </span>
                        {cat.missingSecrets > 0 && (
                          <Badge
                            color="warning"
                            variant="soft"
                            className="tabular-nums text-[10px]"
                          >
                            {cat.missingSecrets} secret
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs font-semibold tabular-nums text-foreground">
                        {cat.enabled} / {cat.allowedInTier} aktif
                      </span>
                    </div>
                    <Progress value={percent} size="xs" color="primary" />
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Right: OAuth Clients & API Keys */}
      <Card className="lg:col-span-7">
        <Tabs defaultValue="oauth-clients">
          <CardHeader className="mb-0 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base font-semibold">
                Integrasi & Kredensial Aplikasi
              </CardTitle>
              <CardDescription>
                Ringkasan aplikasi OAuth terhubung dan API key server-to-server.
              </CardDescription>
            </div>
            <TabsList className="h-9 self-start sm:self-auto">
              <TabsTrigger
                value="oauth-clients"
                className="gap-1.5 text-xs tabular-nums"
              >
                <AppWindow className="h-3.5 w-3.5" />
                OAuth Clients ({overview.oauthClients.total})
              </TabsTrigger>
              <TabsTrigger
                value="api-keys"
                className="gap-1.5 text-xs tabular-nums"
              >
                <KeyRound className="h-3.5 w-3.5" />
                API Keys ({overview.apiKeys.total})
              </TabsTrigger>
            </TabsList>
          </CardHeader>

          <CardContent className="pt-5">
            <TabsContent value="oauth-clients" className="mt-0 space-y-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="tabular-nums">
                  {overview.oauthClients.active} aktif ·{" "}
                  {overview.oauthClients.pkceCount} wajib PKCE
                  {overview.quotas.maxOAuthClients !== null
                    ? ` · Kuota maks ${overview.quotas.maxOAuthClients}`
                    : ""}
                </span>
                <Button size="xs" variant="ghost" color="default" asChild>
                  <Link
                    to="/tenants/$tenantId/oauth-clients"
                    params={{ tenantId }}
                  >
                    Lihat Semua
                    <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>

              {recentOAuthClients.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-surface-subtle/50 p-6 text-center">
                  <AppWindow className="h-7 w-7 text-muted-foreground" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      Belum ada OAuth client terdaftar
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Daftarkan aplikasi web, mobile, atau MCP client agar
                      pengguna dapat login ke aplikasi ini.
                    </p>
                  </div>
                  <Button size="sm" color="primary" asChild>
                    <Link
                      to="/tenants/$tenantId/oauth-clients"
                      params={{ tenantId }}
                    >
                      Tambah OAuth Client
                      <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recentOAuthClients.map((client) => (
                    <div
                      key={client.id}
                      className="flex flex-col justify-between gap-2.5 rounded-lg border border-border/70 bg-surface-subtle/50 p-3 transition-colors hover:bg-surface-subtle sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-semibold text-foreground">
                            {client.name}
                          </span>
                          <Badge color="info" variant="soft">
                            {OAUTH_TYPE_LABEL[client.type] ?? client.type}
                          </Badge>
                          <Badge
                            color={client.pkceRequired ? "success" : "warning"}
                            variant="outline"
                          >
                            {client.pkceRequired ? "PKCE Wajib" : "Non-PKCE"}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground/80">
                            {client.clientId}
                          </code>
                          <span className="tabular-nums">
                            {client.redirectUriCount} redirect URI
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <Badge
                          color={client.active ? "success" : "secondary"}
                          variant="soft"
                        >
                          {client.active ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="api-keys" className="mt-0 space-y-3">
              {!overview.quotas.apiKeyAllowed ? (
                <Alert color="info" variant="soft" className="items-start">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <div className="flex-1 space-y-2">
                    <AlertTitle className="mb-0 text-sm font-semibold">
                      API Key tersedia mulai paket Basic+
                    </AlertTitle>
                    <AlertDescription className="text-xs">
                      Paket saat ini tidak mencakup akses API key M2M. Upgrade
                      ke paket Basic atau lebih tinggi untuk membuat kunci
                      autentikasi server-to-server.
                    </AlertDescription>
                    <div>
                      <Button size="sm" color="info" variant="outline" asChild>
                        <Link
                          to="/tenants/$tenantId/billing"
                          params={{ tenantId }}
                        >
                          Lihat Paket & Billing
                          <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </Alert>
              ) : !overview.quotas.apiKeyEnabled ? (
                <Alert color="warning" variant="soft" className="items-start">
                  <ShieldAlert
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden
                  />
                  <div className="flex-1 space-y-2">
                    <AlertTitle className="mb-0 text-sm font-semibold">
                      Fitur API Key sedang nonaktif
                    </AlertTitle>
                    <AlertDescription className="text-xs">
                      Paket aplikasi sudah mendukung API Key, namun plugin API Key
                      belum diaktifkan di konfigurasi Fitur IAM.
                    </AlertDescription>
                    <div>
                      <Button
                        size="sm"
                        color="warning"
                        variant="outline"
                        asChild
                      >
                        <Link
                          to="/tenants/$tenantId/features"
                          params={{ tenantId }}
                        >
                          Aktifkan di Fitur IAM
                          <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </Alert>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="tabular-nums">
                      {overview.apiKeys.active} aktif ·{" "}
                      {overview.apiKeys.totalRequests.toLocaleString("id-ID")}{" "}
                      total request
                    </span>
                    <Button size="xs" variant="ghost" color="default" asChild>
                      <Link
                        to="/tenants/$tenantId/api-keys"
                        params={{ tenantId }}
                      >
                        Kelola API Keys
                        <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>

                  {recentApiKeys.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-surface-subtle/50 p-6 text-center">
                      <KeyRound className="h-7 w-7 text-muted-foreground" />
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-foreground">
                          Belum ada API key dibuat
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Buat API key untuk integrasi backend layanan atau
                          otomasi server-to-server.
                        </p>
                      </div>
                      <Button size="sm" color="primary" asChild>
                        <Link
                          to="/tenants/$tenantId/api-keys"
                          params={{ tenantId }}
                        >
                          Buat API Key
                          <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {recentApiKeys.map((apiKey) => (
                        <div
                          key={apiKey.id}
                          className="flex flex-col justify-between gap-2.5 rounded-lg border border-border/70 bg-surface-subtle/50 p-3 transition-colors hover:bg-surface-subtle sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="truncate text-sm font-semibold text-foreground">
                                {apiKey.name}
                              </span>
                              {apiKey.prefix && (
                                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground/80">
                                  {apiKey.prefix}***
                                </code>
                              )}
                              <Badge
                                color={apiKey.enabled ? "success" : "secondary"}
                                variant="soft"
                              >
                                {apiKey.enabled ? "Aktif" : "Nonaktif"}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                              <span className="tabular-nums">
                                Terakhir dipakai:{" "}
                                {apiKey.lastRequest
                                  ? formatDate(
                                      apiKey.lastRequest,
                                      "dd MMM · HH:mm",
                                    )
                                  : "Belum pernah"}
                              </span>
                              {apiKey.expiresAt && (
                                <span className="tabular-nums">
                                  Kedaluwarsa: {formatDate(apiKey.expiresAt)}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="shrink-0 text-right">
                            <span className="text-sm font-bold tabular-nums text-foreground">
                              {apiKey.requestCount.toLocaleString("id-ID")}
                            </span>
                            <p className="text-[11px] text-muted-foreground">
                              request
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>
    </div>
  );
}
