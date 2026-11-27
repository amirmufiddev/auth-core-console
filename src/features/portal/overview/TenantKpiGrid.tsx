import {
  Activity,
  AlertTriangle,
  AppWindow,
  Building2,
  KeyRound,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import type { TenantOverviewData } from "@/api/tenant-service";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export function TenantKpiGrid({
  overview,
}: {
  overview: TenantOverviewData;
}) {
  const oauthQuotaLabel =
    overview.quotas.maxOAuthClients === null
      ? "Unlimited"
      : `${overview.quotas.maxOAuthClients} maks`;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {/* 1. Users */}
      <Card className="border-t-2 border-t-primary transition-all hover:shadow-md">
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary-soft-foreground">
              <Users className="h-4 w-4" />
            </span>
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              <Badge color="success" variant="soft" className="tabular-nums">
                {overview.users.verified} terverifikasi
              </Badge>
              {overview.users.banned > 0 && (
                <Badge
                  color="destructive"
                  variant="soft"
                  className="tabular-nums"
                >
                  {overview.users.banned} dibekukan
                </Badge>
              )}
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-foreground">
            {overview.users.total.toLocaleString("id-ID")}
          </div>
          <p className="mt-1 text-xs font-medium text-foreground/85">
            Total Pengguna Tenant
          </p>
          <p className="text-[11px] tabular-nums text-muted-foreground">
            {overview.users.twoFactorEnabled.toLocaleString("id-ID")} akun
            mengaktifkan 2FA
          </p>
        </CardContent>
      </Card>

      {/* 2. Active Sessions & Tokens */}
      <Card className="border-t-2 border-t-tertiary transition-all hover:shadow-md">
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-tertiary-soft text-tertiary-soft-foreground">
              <Activity className="h-4 w-4" />
            </span>
            <Badge color="tertiary" variant="soft" className="tabular-nums">
              <TrendingUp className="mr-1 h-3 w-3" />
              {overview.sessions.activeOAuthTokens.toLocaleString("id-ID")} token
            </Badge>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-foreground">
            {overview.sessions.active.toLocaleString("id-ID")}
          </div>
          <p className="mt-1 text-xs font-medium text-foreground/85">
            Sesi Aktif & Token OAuth
          </p>
          <p className="text-[11px] tabular-nums text-muted-foreground">
            {overview.sessions.activeOAuthTokens.toLocaleString("id-ID")} access
            token OAuth aktif saat ini
          </p>
        </CardContent>
      </Card>

      {/* 3. Auth Events 24h */}
      <Card className="border-t-2 border-t-warning transition-all hover:shadow-md">
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-warning-soft text-warning">
              <KeyRound className="h-4 w-4" />
            </span>
            <Badge color="secondary" variant="soft">
              24 Jam
            </Badge>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-foreground">
            {overview.sessions.authEvents24h.toLocaleString("id-ID")}
          </div>
          <p className="mt-1 text-xs font-medium text-foreground/85">
            Auth Events (24 Jam)
          </p>
          <p className="text-[11px] text-muted-foreground">
            Event autentikasi, RBAC & audit trail
          </p>
        </CardContent>
      </Card>

      {/* 4. Connected OAuth Apps & Quota */}
      <Card className="border-t-2 border-t-info transition-all hover:shadow-md">
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-info-soft text-info">
              <AppWindow className="h-4 w-4" />
            </span>
            <Badge color="info" variant="soft" className="tabular-nums">
              Kuota: {oauthQuotaLabel}
            </Badge>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-foreground">
            {overview.oauthClients.total.toLocaleString("id-ID")}
            {overview.quotas.maxOAuthClients !== null && (
              <span className="text-sm font-normal text-muted-foreground">
                {" "}
                / {overview.quotas.maxOAuthClients}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs font-medium text-foreground/85">
            Aplikasi OAuth Terhubung
          </p>
          <p className="text-[11px] tabular-nums text-muted-foreground">
            {overview.oauthClients.active} aktif ·{" "}
            {overview.oauthClients.pkceCount} wajib PKCE
          </p>
        </CardContent>
      </Card>

      {/* 5. Organizations & RBAC */}
      <Card className="border-t-2 border-t-success transition-all hover:shadow-md">
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-success-soft text-success">
              <Building2 className="h-4 w-4" />
            </span>
            <Badge color="secondary" variant="soft" className="tabular-nums">
              {overview.rbac.roleTemplateCount} role ·{" "}
              {overview.rbac.permissionCount} izin
            </Badge>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-foreground">
            {overview.organizations.total.toLocaleString("id-ID")}
          </div>
          <p className="mt-1 text-xs font-medium text-foreground/85">
            Organisasi & Template RBAC
          </p>
          <p className="text-[11px] tabular-nums text-muted-foreground">
            {overview.organizations.totalMembers.toLocaleString("id-ID")} anggota
            · {overview.organizations.pendingInvitations} undangan tertunda
          </p>
        </CardContent>
      </Card>

      {/* 6. IAM Features & API Keys */}
      <Card
        className={`border-t-2 transition-all hover:shadow-md ${
          overview.features.missingSecretsCount > 0
            ? "border-t-destructive"
            : "border-t-primary"
        }`}
      >
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                overview.features.missingSecretsCount > 0
                  ? "bg-destructive-soft text-destructive"
                  : "bg-primary-soft text-primary-soft-foreground"
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
            </span>
            {overview.features.missingSecretsCount > 0 ? (
              <Badge
                color="destructive"
                variant="soft"
                className="tabular-nums"
              >
                <AlertTriangle className="mr-1 h-3 w-3" />
                {overview.features.missingSecretsCount} secret belum diisi
              </Badge>
            ) : !overview.quotas.apiKeyAllowed ? (
              <Badge color="secondary" variant="soft">
                Tier Basic+
              </Badge>
            ) : !overview.quotas.apiKeyEnabled ? (
              <Badge color="warning" variant="soft">
                API Key Nonaktif
              </Badge>
            ) : (
              <Badge color="success" variant="soft" className="tabular-nums">
                {overview.apiKeys.active}/{overview.apiKeys.total} API key
              </Badge>
            )}
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-foreground">
            {overview.features.enabled}{" "}
            <span className="text-sm font-normal text-muted-foreground">
              / {overview.features.allowedInTier} fitur
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-foreground/85">
            Fitur IAM & API Key Server
          </p>
          <p className="text-[11px] tabular-nums text-muted-foreground">
            {overview.quotas.apiKeyAllowed
              ? `${overview.apiKeys.totalRequests.toLocaleString("id-ID")} total request API key`
              : "API key M2M tersedia mulai paket Basic"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
