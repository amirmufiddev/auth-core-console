import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Lock,
} from "lucide-react";
import type { TenantOverviewData } from "@/api/tenant-service";
import { cn } from "@/lib/utils";
import {
  computeSetupChecklist,
  type SetupChecklistItem,
} from "@/features/portal/overview/overview-helpers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";

type TenantSubRoute =
  | "/tenants/$tenantId/settings"
  | "/tenants/$tenantId/oauth-clients"
  | "/tenants/$tenantId/features"
  | "/tenants/$tenantId/roles"
  | "/tenants/$tenantId/role-templates"
  | "/tenants/$tenantId/api-keys"
  | "/tenants/$tenantId/billing";

function resolveChecklistRoute(
  item: SetupChecklistItem,
  tenantId: string,
): TenantSubRoute {
  const prefix = `/tenants/${tenantId}`;
  const suffix = item.href.startsWith(prefix)
    ? item.href.slice(prefix.length)
    : "";

  switch (suffix) {
    case "/settings":
      return "/tenants/$tenantId/settings";
    case "/oauth-clients":
      return "/tenants/$tenantId/oauth-clients";
    case "/features":
      return "/tenants/$tenantId/features";
    case "/roles":
      return "/tenants/$tenantId/roles";
    case "/role-templates":
      return "/tenants/$tenantId/role-templates";
    case "/api-keys":
      return "/tenants/$tenantId/api-keys";
    case "/billing":
      return "/tenants/$tenantId/billing";
    default:
      return "/tenants/$tenantId/settings";
  }
}

export function TenantSetupChecklist({
  overview,
}: {
  overview: TenantOverviewData;
}) {
  const checklist = computeSetupChecklist(overview);
  const isAllDone = checklist.percent === 100;
  const [prevTenantId, setPrevTenantId] = useState(overview.tenant.id);
  const [isOpen, setIsOpen] = useState(!isAllDone);

  if (prevTenantId !== overview.tenant.id) {
    setPrevTenantId(overview.tenant.id);
    setIsOpen(!isAllDone);
  }

  return (
    <Card>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CardHeader
          className={cn(
            "mb-0 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
            !isOpen && "border-b-0",
          )}
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-base font-semibold">
                Checklist Kesiapan Aplikasi
              </CardTitle>
              <Badge
                color={isAllDone ? "success" : "info"}
                variant="soft"
                className="tabular-nums"
              >
                {checklist.completedCount}/{checklist.totalRequiredCount}{" "}
                selesai ({checklist.percent}%)
              </Badge>
            </div>
            <CardDescription>
              {isAllDone
                ? "Seluruh langkah inti telah terpenuhi. Aplikasi siap melayani autentikasi produksi."
                : "Lengkapi langkah berikut agar aplikasi dan pengguna dapat terhubung dengan aman."}
            </CardDescription>
          </div>

          <div className="flex items-center gap-3 self-stretch sm:self-auto">
            <div className="w-full min-w-[140px] sm:w-40">
              <Progress
                value={checklist.percent}
                color={isAllDone ? "success" : "primary"}
                size="sm"
              />
            </div>
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="outline"
                color="secondary"
                size="sm"
                aria-label={
                  isOpen ? "Ciutkan checklist" : "Tampilkan checklist"
                }
              >
                {isOpen ? (
                  <>
                    Tutup
                    <ChevronUp className="ml-1.5 h-4 w-4" />
                  </>
                ) : (
                  <>
                    Detail
                    <ChevronDown className="ml-1.5 h-4 w-4" />
                  </>
                )}
              </Button>
            </CollapsibleTrigger>
          </div>
        </CardHeader>

        <CollapsibleContent>
          <CardContent className="space-y-2.5 pt-5">
            {checklist.items.map((item) => {
              const targetRoute = resolveChecklistRoute(
                item,
                overview.tenant.id,
              );
              const isComplete = item.status === "complete";
              const isLocked = item.status === "optional_locked";

              return (
                <Link
                  key={item.id}
                  to={targetRoute}
                  params={{ tenantId: overview.tenant.id }}
                  className={cn(
                    "group flex flex-col justify-between gap-3 rounded-lg border p-3.5 transition-colors sm:flex-row sm:items-center",
                    isComplete
                      ? "border-border/70 bg-surface-subtle/50 hover:bg-surface-subtle"
                      : isLocked
                        ? "border-border/60 bg-muted/40 hover:bg-muted/70"
                        : "border-warning/30 bg-warning-soft/50 hover:bg-warning-soft/80",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                        isComplete
                          ? "bg-success-soft text-success"
                          : isLocked
                            ? "bg-muted text-muted-foreground"
                            : "bg-warning/15 text-warning",
                      )}
                    >
                      {isComplete ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : isLocked ? (
                        <Lock className="h-3.5 w-3.5" />
                      ) : (
                        <Circle className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {item.label}
                        </span>
                        {item.badgeText && (
                          <Badge
                            color={isLocked ? "secondary" : "warning"}
                            variant="soft"
                          >
                            {item.badgeText}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary transition-transform group-hover:translate-x-0.5">
                    {isComplete
                      ? "Tinjau"
                      : isLocked
                        ? "Lihat Paket"
                        : "Konfigurasi"}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
