import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useRouter } from "@tanstack/react-router";
import {
  Check,
  Copy,
  CreditCard,
  ExternalLink,
  Globe,
  KeyRound,
  Layers,
  Lock,
  Save,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { getApiBaseUrl } from "@/api/client";
import {
  type TenantRecord,
  getMyTenant,
  getTenantOverview,
  updateMyTenant,
} from "@/api/tenant-service";
import type { TenantShellMode } from "@/lib/console-shell";
import { formatDate } from "@/lib/utils";
import {
  type UpdatePortalTenantValues,
  updatePortalTenantSchema,
} from "@/features/portal/schema";
import {
  TenantBillingStatusBadge,
  TenantStatusBadge,
  TenantTierBadge,
} from "@/features/portal/TenantBadges";
import { OwnerOnly } from "@/components/layout/Can";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

function buildTenantLoginUrl(slug: string): string {
  if (typeof window === "undefined") return `/t/${slug}/login`;
  return `${window.location.origin}/t/${slug}/login`;
}

function buildOidcDiscoveryUrl(): string {
  const apiBase = getApiBaseUrl();
  if (apiBase) return `${apiBase}/api/auth/.well-known/openid-configuration`;
  if (typeof window === "undefined") {
    return "/api/auth/.well-known/openid-configuration";
  }
  return `${window.location.origin}/api/auth/.well-known/openid-configuration`;
}

export function PortalTenantSettingsTab({
  tenantId,
  tenant: tenantProp,
  mode = "owner",
}: {
  tenantId: string;
  tenant?: TenantRecord;
  mode?: TenantShellMode;
}) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const tenantQuery = useQuery({
    queryKey: ["portal-tenant", tenantId],
    queryFn: () => getMyTenant(tenantId),
    enabled: !tenantProp,
  });

  const tenant = tenantProp ?? tenantQuery.data;

  const overviewQuery = useQuery({
    queryKey: ["portal-tenant-overview", tenantId, mode],
    queryFn: () => getTenantOverview(tenantId, mode),
    enabled: Boolean(tenant),
  });

  const tenantForm = useForm<UpdatePortalTenantValues>({
    resolver: zodResolver(updatePortalTenantSchema),
    defaultValues: { name: tenantProp?.name ?? "" },
  });

  useEffect(() => {
    if (tenant?.name) {
      tenantForm.reset({ name: tenant.name });
    }
  }, [tenant?.id, tenant?.name, tenantForm]);

  const updateTenantMutation = useMutation({
    mutationFn: (vals: UpdatePortalTenantValues) =>
      updateMyTenant(tenantId, { name: vals.name }),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: ["portal-tenant", tenantId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["portal-tenant-overview", tenantId],
      });
      void queryClient.invalidateQueries({ queryKey: ["portal-tenants"] });
      void router.invalidate();
      toast.success(`Nama aplikasi '${updated.name}' berhasil disimpan.`);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal memperbarui nama aplikasi.",
      );
    },
  });

  async function copyValue(key: string, value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success(`${label} disalin ke clipboard.`);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      toast.error("Gagal menyalin ke clipboard.");
    }
  }

  if (tenantQuery.isLoading && !tenantProp) {
    return <Skeleton className="h-72 w-full" />;
  }

  if (!tenant) return null;

  const loginUrl = buildTenantLoginUrl(tenant.slug);
  const oidcUrl = buildOidcDiscoveryUrl();
  const overview = overviewQuery.data;

  const oauthTotal = overview?.oauthClients.total ?? 0;
  const oauthMax = overview?.quotas.maxOAuthClients ?? null;
  const oauthPct =
    oauthMax && oauthMax > 0
      ? Math.min(100, Math.round((oauthTotal / oauthMax) * 100))
      : null;

  const allowedFeatures = overview?.features.allowedInTier ?? 0;
  const enabledFeatures = overview?.features.enabled ?? 0;
  const featurePct =
    allowedFeatures > 0
      ? Math.min(100, Math.round((enabledFeatures / allowedFeatures) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Summary Header Card */}
      <Card>
        <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-semibold tracking-tight text-default-900">
                {tenant.name}
              </h2>
              <span className="inline-flex items-center rounded-md bg-muted px-2.5 py-0.5 font-mono text-xs font-semibold text-foreground/85">
                {tenant.slug}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <TenantStatusBadge status={tenant.status} prefix="Status" />
              <TenantTierBadge tierId={tenant.tierId} prefix="Paket" />
              <TenantBillingStatusBadge
                status={tenant.billingStatus}
                prefix="Billing"
              />
              <Badge color="secondary" variant="soft" className="tabular-nums">
                Config v{tenant.configVersion}
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" color="secondary" size="sm" asChild>
              <a href={loginUrl} target="_blank" rel="noreferrer">
                <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                Halaman Login
              </a>
            </Button>
            <Button color="primary" size="sm" asChild>
              <Link to="/tenants/$tenantId/billing" params={{ tenantId }}>
                <CreditCard className="mr-1.5 h-3.5 w-3.5" />
                Kelola Paket
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Profile Form & Integration Endpoints */}
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Profil & Identitas Aplikasi
              </CardTitle>
              <CardDescription>
                Perbarui nama tampilan aplikasi. Slug digunakan untuk URL
                autentikasi dan tidak dapat diubah setelah dibuat.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={tenantForm.handleSubmit((vals) =>
                  updateTenantMutation.mutate(vals),
                )}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="detail-ten-name">Nama Aplikasi</Label>
                  <Input
                    id="detail-ten-name"
                    placeholder="Contoh: PT Acme Indonesia"
                    {...tenantForm.register("name")}
                  />
                  {tenantForm.formState.errors.name && (
                    <p className="text-xs text-destructive">
                      {tenantForm.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="detail-ten-slug"
                    className="flex items-center gap-1.5"
                  >
                    <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                    Slug Aplikasi (Immutable)
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="detail-ten-slug"
                      value={tenant.slug}
                      readOnly
                      className="bg-muted/60 font-mono text-sm text-default-800"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      color="secondary"
                      aria-label="Salin slug aplikasi"
                      onClick={() =>
                        void copyValue("slug", tenant.slug, "Slug aplikasi")
                      }
                    >
                      {copiedKey === "slug" ? (
                        <Check className="h-4 w-4 text-success" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Digunakan pada URL login{" "}
                    <span className="font-mono">/t/{tenant.slug}/login</span>{" "}
                    dan konsistensi routing OIDC.
                  </p>
                </div>

                <div className="flex justify-end pt-2">
                  <OwnerOnly>
                    <Button
                      type="submit"
                      color="primary"
                      disabled={updateTenantMutation.isPending}
                    >
                      <Save className="mr-1.5 h-4 w-4" />
                      {updateTenantMutation.isPending
                        ? "Menyimpan..."
                        : "Simpan Perubahan"}
                    </Button>
                  </OwnerOnly>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <Globe className="h-4 w-4 text-primary" />
                Endpoint & Integrasi
              </CardTitle>
              <CardDescription>
                Gunakan endpoint berikut saat menghubungkan aplikasi frontend,
                backend, atau provider OIDC ke aplikasi ini.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  URL Login Aplikasi
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    readOnly
                    value={loginUrl}
                    className="bg-surface-subtle font-mono text-xs"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    color="secondary"
                    aria-label="Salin Login URL"
                    onClick={() =>
                      void copyValue("loginUrl", loginUrl, "URL Login Aplikasi")
                    }
                  >
                    {copiedKey === "loginUrl" ? (
                      <Check className="h-4 w-4 text-success" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  OIDC Discovery Endpoint
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    readOnly
                    value={oidcUrl}
                    className="bg-surface-subtle font-mono text-xs"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    color="secondary"
                    aria-label="Salin OIDC Discovery URL"
                    onClick={() =>
                      void copyValue(
                        "oidcUrl",
                        oidcUrl,
                        "OIDC Discovery Endpoint",
                      )
                    }
                  >
                    {copiedKey === "oidcUrl" ? (
                      <Check className="h-4 w-4 text-success" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <Button variant="outline" color="secondary" size="sm" asChild>
                  <Link
                    to="/tenants/$tenantId/oauth-clients"
                    params={{ tenantId }}
                  >
                    <Layers className="mr-1.5 h-3.5 w-3.5" />
                    Kelola Aplikasi Terhubung
                  </Link>
                </Button>
                <Button variant="outline" color="secondary" size="sm" asChild>
                  <Link to="/tenants/$tenantId/features" params={{ tenantId }}>
                    <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                    Konfigurasi Fitur IAM
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Live Runtime & Capacity Summary */}
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Ringkasan Runtime & Kapasitas
              </CardTitle>
              <CardDescription>
                Status konfigurasi langganan dan penggunaan kuota aplikasi saat
                ini.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <span className="text-muted-foreground">Tier Aktif</span>
                  <TenantTierBadge tierId={tenant.tierId} />
                </div>
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <span className="text-muted-foreground">Status Aplikasi</span>
                  <TenantStatusBadge status={tenant.status} />
                </div>
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <span className="text-muted-foreground">Status Billing</span>
                  <TenantBillingStatusBadge status={tenant.billingStatus} />
                </div>
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <span className="text-muted-foreground">Config Version</span>
                  <span className="tabular-nums font-semibold text-default-900">
                    v{tenant.configVersion}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <span className="text-muted-foreground">Dibuat</span>
                  <span className="tabular-nums text-default-800">
                    {formatDate(tenant.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    Terakhir Diperbarui
                  </span>
                  <span className="tabular-nums text-default-800">
                    {formatDate(tenant.updatedAt)}
                  </span>
                </div>
              </div>

              {overviewQuery.isLoading ? (
                <div className="space-y-3 pt-2">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : overview ? (
                <div className="space-y-4 rounded-xl border border-border bg-surface-subtle p-4 text-xs">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-default-800">
                        Kuota OAuth Client
                      </span>
                      <span className="tabular-nums font-semibold text-default-900">
                        {oauthTotal} /{" "}
                        {oauthMax !== null ? oauthMax : "Tak Terbatas"}
                      </span>
                    </div>
                    {oauthPct !== null && (
                      <Progress value={oauthPct} className="h-2" />
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-default-800">
                        Fitur IAM Aktif
                      </span>
                      <span className="tabular-nums font-semibold text-default-900">
                        {enabledFeatures} / {allowedFeatures} tersedia
                      </span>
                    </div>
                    <Progress value={featurePct} className="h-2" />
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="rounded-lg border border-border bg-card p-2.5">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Users className="h-3.5 w-3.5 text-primary" />
                        <span>Pengguna & Org</span>
                      </div>
                      <div className="mt-1 tabular-nums text-sm font-semibold text-default-900">
                        {overview.users.total} user ·{" "}
                        {overview.organizations.total} org
                      </div>
                    </div>

                    <div className="rounded-lg border border-border bg-card p-2.5">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <KeyRound className="h-3.5 w-3.5 text-primary" />
                        <span>API Key Server</span>
                      </div>
                      <div className="mt-1 text-sm font-semibold text-default-900">
                        {overview.quotas.apiKeyAllowed
                          ? overview.quotas.apiKeyEnabled
                            ? "Aktif"
                            : "Siap Diaktifkan"
                          : "Perlu Paket Basic+"}
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
