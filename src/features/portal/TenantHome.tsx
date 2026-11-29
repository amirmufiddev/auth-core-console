import { useQuery } from "@tanstack/react-query";
import { AlertCircle, RefreshCw } from "lucide-react";
import { getTenantOverview, type TenantRecord } from "@/api/tenant-service";
import type { TenantShellMode } from "@/lib/console-shell";
import { TenantActivityPanel } from "@/features/portal/overview/TenantActivityPanel";
import { TenantAnalyticsSection } from "@/features/portal/overview/TenantAnalyticsSection";
import { TenantHeroBanner } from "@/features/portal/overview/TenantHeroBanner";
import { TenantIntegrationsPanel } from "@/features/portal/overview/TenantIntegrationsPanel";
import { TenantKpiGrid } from "@/features/portal/overview/TenantKpiGrid";
import { TenantSetupChecklist } from "@/features/portal/overview/TenantSetupChecklist";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function TenantOverviewSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat ringkasan aplikasi">
      <Card>
        <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-5 w-52" />
            <Skeleton className="h-3.5 w-72" />
          </div>
          <Skeleton className="h-8 w-40" />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, idx) => (
          <Card key={idx}>
            <CardContent className="space-y-3 p-5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-9 w-9 rounded-lg" />
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
              <Skeleton className="h-7 w-20" />
              <Skeleton className="h-3.5 w-36" />
              <Skeleton className="h-3 w-44" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="mb-0">
            <Skeleton className="h-5 w-56" />
          </CardHeader>
          <CardContent className="pt-4">
            <Skeleton className="h-72 w-full" />
          </CardContent>
        </Card>
        <Card className="lg:col-span-5">
          <CardHeader className="mb-0">
            <Skeleton className="h-5 w-48" />
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            <Skeleton className="h-44 w-full" />
            <div className="grid grid-cols-2 gap-2.5">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader className="mb-0">
            <Skeleton className="h-5 w-40" />
          </CardHeader>
          <CardContent className="space-y-2.5 pt-4">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </CardContent>
        </Card>
        <Card className="lg:col-span-7">
          <CardHeader className="mb-0">
            <Skeleton className="h-5 w-52" />
          </CardHeader>
          <CardContent className="space-y-2.5 pt-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function TenantHome({
  tenant,
  mode,
}: {
  tenant: TenantRecord;
  mode: TenantShellMode;
}) {
  const overviewQuery = useQuery({
    queryKey: ["portal-tenant-overview", tenant.id, mode],
    queryFn: () => getTenantOverview(tenant.id, mode),
  });

  const activeTenant = overviewQuery.data?.tenant ?? tenant;

  return (
    <div className="space-y-6">
      <TenantHeroBanner tenant={activeTenant} mode={mode} />

      {overviewQuery.isLoading ? (
        <TenantOverviewSkeleton />
      ) : overviewQuery.isError ? (
        <Alert color="destructive" variant="soft" className="items-start">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <AlertTitle className="mb-0 text-sm font-semibold">
                Gagal memuat ringkasan tenant
              </AlertTitle>
              <AlertDescription className="text-xs">
                {overviewQuery.error instanceof Error
                  ? overviewQuery.error.message
                  : "Terjadi kesalahan saat mengambil data overview aplikasi."}
              </AlertDescription>
            </div>
            <Button
              type="button"
              size="sm"
              color="destructive"
              variant="outline"
              onClick={() => void overviewQuery.refetch()}
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Muat Ulang
            </Button>
          </div>
        </Alert>
      ) : overviewQuery.data ? (
        <>
          <TenantSetupChecklist overview={overviewQuery.data} />
          <TenantKpiGrid overview={overviewQuery.data} />
          <TenantAnalyticsSection overview={overviewQuery.data} />
          <TenantIntegrationsPanel overview={overviewQuery.data} />
          <TenantActivityPanel overview={overviewQuery.data} />
        </>
      ) : null}
    </div>
  );
}
