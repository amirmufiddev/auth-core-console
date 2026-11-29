import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  CreditCard,
  ShieldAlert,
  Users,
} from "lucide-react";
import {
  formatCurrency,
  type TenantOverviewData,
} from "@/api/tenant-service";
import { formatDate } from "@/lib/utils";
import {
  BillingRecordStatusBadge,
  TenantBillingStatusBadge,
  TenantTierBadge,
} from "@/features/portal/TenantBadges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function TenantActivityPanel({
  overview,
}: {
  overview: TenantOverviewData;
}) {
  const tenantId = overview.tenant.id;
  const recentUsers = overview.users.recent.slice(0, 5);
  const recentOrgs = overview.organizations.recent.slice(0, 5);
  const latestBilling = overview.billing.recentRecords[0] ?? null;
  const recentAuditLogs = overview.auditLogs.recent.slice(0, 6);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: Users & Organizations */}
      <Card className="lg:col-span-5">
        <Tabs defaultValue="users">
          <CardHeader className="mb-0 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base font-semibold">
                Direktori Terbaru
              </CardTitle>
              <CardDescription>
                Pengguna dan organisasi yang baru bergabung di aplikasi ini.
              </CardDescription>
            </div>
            <TabsList className="h-9 self-start sm:self-auto">
              <TabsTrigger
                value="users"
                className="gap-1.5 text-xs tabular-nums"
              >
                <Users className="h-3.5 w-3.5" />
                Pengguna ({overview.users.total})
              </TabsTrigger>
              <TabsTrigger
                value="organizations"
                className="gap-1.5 text-xs tabular-nums"
              >
                <Building2 className="h-3.5 w-3.5" />
                Organisasi ({overview.organizations.total})
              </TabsTrigger>
            </TabsList>
          </CardHeader>

          <CardContent className="pt-5">
            <TabsContent value="users" className="mt-0 space-y-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="tabular-nums">
                  {overview.users.verified} terverifikasi ·{" "}
                  {overview.users.twoFactorEnabled} 2FA
                </span>
                <Button size="xs" variant="ghost" color="default" asChild>
                  <Link to="/tenants/$tenantId/users" params={{ tenantId }}>
                    Lihat Semua
                    <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>

              {recentUsers.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-surface-subtle/50 p-6 text-center">
                  <Users className="h-6 w-6 text-muted-foreground" />
                  <p className="text-xs font-medium text-foreground">
                    Belum ada pengguna terdaftar
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Pengguna akan muncul di sini setelah mendaftar melalui URL
                    login aplikasi.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recentUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex flex-col justify-between gap-2 rounded-lg border border-border/70 bg-surface-subtle/50 p-3 transition-colors hover:bg-surface-subtle"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {user.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                        <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                          {formatDate(user.createdAt)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          color={user.emailVerified ? "success" : "warning"}
                          variant="soft"
                        >
                          {user.emailVerified
                            ? "Terverifikasi"
                            : "Belum Verifikasi"}
                        </Badge>
                        {user.twoFactorEnabled && (
                          <Badge color="info" variant="soft">
                            2FA Aktif
                          </Badge>
                        )}
                        {user.banned && (
                          <Badge color="destructive" variant="soft">
                            Dibekukan
                          </Badge>
                        )}
                        {user.lastLoginMethod && (
                          <Badge
                            color="secondary"
                            variant="outline"
                            className="text-[10px] uppercase"
                          >
                            {user.lastLoginMethod}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="organizations" className="mt-0 space-y-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="tabular-nums">
                  {overview.organizations.totalMembers} total anggota ·{" "}
                  {overview.organizations.pendingInvitations} undangan tertunda
                </span>
                <Button size="xs" variant="ghost" color="default" asChild>
                  <Link
                    to="/tenants/$tenantId/organizations"
                    params={{ tenantId }}
                  >
                    Lihat Semua
                    <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>

              {recentOrgs.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-surface-subtle/50 p-6 text-center">
                  <Building2 className="h-6 w-6 text-muted-foreground" />
                  <p className="text-xs font-medium text-foreground">
                    Belum ada organisasi dibuat
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Workspace dan organisasi dibuat oleh aplikasi yang terhubung
                    atau melalui konsol.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recentOrgs.map((org) => (
                    <div
                      key={org.id}
                      className="flex flex-col justify-between gap-2 rounded-lg border border-border/70 bg-surface-subtle/50 p-3 transition-colors hover:bg-surface-subtle sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {org.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          {org.slug && (
                            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground/80">
                              {org.slug}
                            </code>
                          )}
                          <span className="tabular-nums">
                            Dibuat {formatDate(org.createdAt)}
                          </span>
                        </div>
                      </div>

                      <Badge
                        color="secondary"
                        variant="soft"
                        className="shrink-0 self-start tabular-nums sm:self-auto"
                      >
                        {org.memberCount} anggota
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>

      {/* Right: Compact Billing Snapshot + Audit Log Feed */}
      <div className="space-y-5 lg:col-span-7">
        {/* Compact Billing Snapshot */}
        <Card>
          <CardHeader className="mb-0 flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <CreditCard className="h-4 w-4 text-primary" />
                Ringkasan Billing & Paket
              </CardTitle>
              <CardDescription className="tabular-nums">
                Status langganan aktif dan catatan tagihan terakhir (
                {overview.billing.totalRecords} total catatan).
              </CardDescription>
            </div>
            <Button size="sm" variant="soft" color="secondary" asChild>
              <Link to="/tenants/$tenantId/billing" params={{ tenantId }}>
                Detail Billing
                <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>

          <CardContent className="pt-4">
            <div className="flex flex-col justify-between gap-4 rounded-lg border border-border/70 bg-surface-subtle/60 p-4 sm:flex-row sm:items-center">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">
                  Paket & Status Billing
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <TenantTierBadge tierId={overview.tenant.tierId} />
                  <TenantBillingStatusBadge
                    status={overview.tenant.billingStatus}
                  />
                </div>
              </div>

              {latestBilling ? (
                <div className="space-y-1 sm:text-right">
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <span className="text-base font-bold tracking-tight tabular-nums text-foreground">
                      {formatCurrency(
                        latestBilling.amount,
                        latestBilling.currency,
                      )}
                    </span>
                    <BillingRecordStatusBadge status={latestBilling.status} />
                  </div>
                  <p className="text-xs tabular-nums text-muted-foreground">
                    Periode {formatDate(latestBilling.periodStart)} –{" "}
                    {formatDate(latestBilling.periodEnd)}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground sm:text-right">
                  Belum ada catatan tagihan untuk aplikasi ini.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 6-item Audit Log Feed */}
        <Card>
          <CardHeader className="mb-0 flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-semibold">
                Aktivitas Keamanan Terbaru
              </CardTitle>
              <CardDescription>
                6 kejadian autentikasi, konfigurasi, dan audit aplikasi terbaru.
              </CardDescription>
            </div>
            <Badge
              variant="soft"
              color="secondary"
              className="shrink-0 tabular-nums"
            >
              {recentAuditLogs.length} kejadian
            </Badge>
          </CardHeader>

          <CardContent className="space-y-2.5 pt-5">
            {recentAuditLogs.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border bg-surface-subtle/50 p-6 text-center text-xs text-muted-foreground">
                Belum ada riwayat audit untuk aplikasi ini. Aktivitas login dan
                perubahan konfigurasi akan tampil di sini.
              </div>
            ) : (
              recentAuditLogs.map((evt) => {
                const isCritical = evt.severity === "critical";
                const isWarning = evt.severity === "warning";

                return (
                  <div
                    key={evt.id}
                    className={
                      isCritical
                        ? "flex flex-col justify-between gap-2 rounded-lg border border-destructive/25 bg-destructive-soft/80 p-3 sm:flex-row sm:items-center"
                        : isWarning
                          ? "flex flex-col justify-between gap-2 rounded-lg border border-warning/25 bg-warning-soft/80 p-3 sm:flex-row sm:items-center"
                          : "flex flex-col justify-between gap-2 rounded-lg border border-border/70 bg-surface-subtle/50 p-3 transition-colors hover:bg-surface-subtle sm:flex-row sm:items-center"
                    }
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        className={
                          isCritical
                            ? "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-destructive/15 text-destructive"
                            : isWarning
                              ? "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-warning/15 text-warning"
                              : "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-success-soft text-success"
                        }
                      >
                        {isCritical ? (
                          <ShieldAlert className="h-4 w-4" />
                        ) : isWarning ? (
                          <AlertTriangle className="h-4 w-4" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-foreground">
                            {evt.action}
                          </span>
                          <Badge
                            color={
                              isCritical
                                ? "destructive"
                                : isWarning
                                  ? "warning"
                                  : "success"
                            }
                            variant="soft"
                          >
                            {evt.severity}
                          </Badge>
                          <Badge
                            color="secondary"
                            variant="outline"
                            className="text-[10px]"
                          >
                            {evt.category}
                          </Badge>
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          Oleh{" "}
                          <span className="font-medium text-foreground/80">
                            {evt.actorEmail ?? "System"}
                          </span>
                          {evt.target && (
                            <>
                              {" "}
                              pada{" "}
                              <span className="font-medium text-foreground/75">
                                {evt.target}
                              </span>
                            </>
                          )}
                          {evt.ipAddress && (
                            <>
                              {" "}
                              ·{" "}
                              <span className="font-mono text-[11px] tabular-nums">
                                {evt.ipAddress}
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                      {formatDate(evt.createdAt, "dd MMM · HH:mm")}
                    </span>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
