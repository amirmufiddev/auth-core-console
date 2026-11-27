import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  Settings,
} from "lucide-react";
import { toast } from "sonner";
import type { TenantRecord } from "@/api/tenant-service";
import type { TenantShellMode } from "@/lib/console-shell";
import { formatDate } from "@/lib/utils";
import { Can } from "@/components/layout/Can";
import { PortalTenantSupportActions } from "@/features/portal/PortalTenantSupportActions";
import {
  TenantBillingStatusBadge,
  TenantStatusBadge,
  TenantTierBadge,
} from "@/features/portal/TenantBadges";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function getTenantInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "TN";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function buildLoginUrl(slug: string): string {
  if (typeof window === "undefined") return `/t/${slug}/login`;
  return `${window.location.origin}/t/${slug}/login`;
}

export function TenantHeroBanner({
  tenant,
  mode,
}: {
  tenant: TenantRecord;
  mode: TenantShellMode;
}) {
  const [copiedTarget, setCopiedTarget] = useState<"id" | "url" | null>(null);
  const url = buildLoginUrl(tenant.slug);
  const initials = getTenantInitials(tenant.name);

  async function copyText(
    text: string,
    target: "id" | "url",
    successMsg: string,
  ) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      toast.success(successMsg);
      window.setTimeout(() => {
        setCopiedTarget((prev) => (prev === target ? null : prev));
      }, 2000);
    } catch {
      toast.error("Gagal menyalin ke clipboard. Salin teks secara manual.");
    }
  }

  return (
    <Card className="border-t-2 border-t-primary overflow-hidden">
      <CardContent className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="flex items-start gap-4">
            <Avatar className="h-14 w-14 shrink-0 rounded-xl border border-primary/20 bg-primary-soft">
              <AvatarFallback className="rounded-xl bg-primary-soft text-base font-bold text-primary-soft-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-semibold tracking-tight text-default-900">
                  {tenant.name}
                </h1>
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

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() =>
                          void copyText(
                            tenant.id,
                            "id",
                            "Tenant ID disalin ke clipboard.",
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-muted/70 px-2 py-0.5 font-mono text-[11px] font-medium text-foreground/80 transition-colors hover:bg-muted"
                      >
                        <span>ID: {tenant.id}</span>
                        {copiedTarget === "id" ? (
                          <Check className="h-3 w-3 text-success" />
                        ) : (
                          <Copy className="h-3 w-3 text-muted-foreground" />
                        )}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent color="secondary">
                      Salin Tenant ID
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <span className="tabular-nums">
                  Dibuat:{" "}
                  <span className="font-medium text-foreground/80">
                    {formatDate(tenant.createdAt)}
                  </span>
                </span>
                <span className="tabular-nums">
                  Diperbarui:{" "}
                  <span className="font-medium text-foreground/80">
                    {formatDate(tenant.updatedAt)}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            {mode === "support" && (
              <Can resource="tenant" action="update">
                <PortalTenantSupportActions tenant={tenant} />
              </Can>
            )}
            <Button variant="outline" color="secondary" size="sm" asChild>
              <Link
                to="/tenants/$tenantId/settings"
                params={{ tenantId: tenant.id }}
              >
                <Settings className="mr-1.5 h-4 w-4" />
                Pengaturan
              </Link>
            </Button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-lg border border-border/80 bg-surface-subtle/75 p-3.5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-soft-foreground">
              <Globe className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                URL Login Pengguna
              </p>
              <code className="block truncate font-mono text-xs font-semibold text-foreground sm:text-sm">
                {url}
              </code>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              color="secondary"
              size="sm"
              onClick={() =>
                void copyText(url, "url", "URL login berhasil disalin.")
              }
            >
              {copiedTarget === "url" ? (
                <Check className="mr-1.5 h-3.5 w-3.5 text-success" />
              ) : (
                <Copy className="mr-1.5 h-3.5 w-3.5" />
              )}
              Salin
            </Button>
            <Button color="primary" size="sm" asChild>
              <a href={url} target="_blank" rel="noreferrer">
                Buka Login
                <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
              </a>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
