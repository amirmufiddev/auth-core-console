import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  RotateCcw,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  type TenantFeatureConfigView,
  getPortalTenantFeatures,
  updatePortalTenantFeature,
} from "@/api/feature-tier-service";
import {
  type BetterAuthFeatureCategory,
  FEATURE_CATEGORY_META,
} from "@/config/better-auth.config";
import { cn } from "@/lib/utils";
import {
  FEATURE_CATEGORY_ORDER,
  type ResolvedFeatureField,
  buildDefaultDraftSettings,
  buildFeatureUpdatePayload,
  buildInitialDraftSettings,
  getFeatureCatalogMeta,
  resolveFeatureFields,
  summarizeFeatureCardStatus,
} from "@/features/portal/features/feature-config-helpers";
import { TenantTierBadge } from "@/features/portal/TenantBadges";
import { OwnerOnly } from "@/components/layout/Can";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";

interface PortalTenantFeaturesTabProps {
  tenantId: string;
  tierId: string;
}

type StatusFilter = "all" | "active" | "attention" | "locked";

export function PortalTenantFeaturesTab({
  tenantId,
  tierId,
}: PortalTenantFeaturesTabProps) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [configuringFeature, setConfiguringFeature] =
    useState<TenantFeatureConfigView | null>(null);
  const [draftEnabled, setDraftEnabled] = useState(false);
  const [draftSettings, setDraftSettings] = useState<
    Record<string, string | number | boolean>
  >({});
  const [draftSecrets, setDraftSecrets] = useState<Record<string, string>>({});
  const [revealedSecrets, setRevealedSecrets] = useState<
    Record<string, boolean>
  >({});
  const [clearSecretKeys, setClearSecretKeys] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const featuresQuery = useQuery({
    queryKey: ["portal-tenant-features", tenantId],
    queryFn: () => getPortalTenantFeatures(tenantId),
  });

  const updateMutation = useMutation({
    mutationFn: (payload: Parameters<typeof updatePortalTenantFeature>[1]) =>
      updatePortalTenantFeature(tenantId, payload),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: ["portal-tenant-features", tenantId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["portal-tenant", tenantId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["portal-tenant-overview", tenantId],
      });
      toast.success(`Konfigurasi '${updated.name}' berhasil disimpan.`);
      setConfiguringFeature(null);
      setFieldErrors({});
    },
    onError: (err) => {
      toast.error(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui konfigurasi fitur aplikasi.",
      );
    },
  });

  const features = useMemo(
    () => featuresQuery.data ?? [],
    [featuresQuery.data],
  );

  const summaryByCode = useMemo(() => {
    const map = new Map<
      string,
      ReturnType<typeof summarizeFeatureCardStatus>
    >();
    for (const feature of features) {
      map.set(
        feature.featureCode,
        summarizeFeatureCardStatus(feature, features),
      );
    }
    return map;
  }, [features]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const f of features) {
      counts.set(f.category, (counts.get(f.category) ?? 0) + 1);
    }
    const ordered = FEATURE_CATEGORY_ORDER.filter((cat) => counts.has(cat));
    const extras = Array.from(counts.keys()).filter(
      (cat) =>
        !FEATURE_CATEGORY_ORDER.includes(cat as BetterAuthFeatureCategory),
    );
    return [...ordered, ...extras].map((category) => ({
      category,
      label:
        FEATURE_CATEGORY_META[category as BetterAuthFeatureCategory]?.label ??
        category,
      count: counts.get(category) ?? 0,
    }));
  }, [features]);

  const filteredFeatures = useMemo(() => {
    const q = search.trim().toLowerCase();
    return features.filter((feature) => {
      if (categoryFilter !== "all" && feature.category !== categoryFilter) {
        return false;
      }

      const isLocked =
        !feature.allowedInTier ||
        feature.status === "disabled" ||
        feature.status === "coming_soon";
      const summary = summaryByCode.get(feature.featureCode);

      if (statusFilter === "active" && !feature.enabled) {
        return false;
      }
      if (statusFilter === "attention" && !summary?.needsSetup) {
        return false;
      }
      if (statusFilter === "locked" && !isLocked) {
        return false;
      }

      if (q) {
        const metaDesc =
          getFeatureCatalogMeta(feature.featureCode)?.description ?? "";
        return (
          feature.name.toLowerCase().includes(q) ||
          feature.featureCode.toLowerCase().includes(q) ||
          metaDesc.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [features, categoryFilter, statusFilter, search, summaryByCode]);

  const configuringFields = useMemo<ResolvedFeatureField[]>(() => {
    if (!configuringFeature) return [];
    return resolveFeatureFields(configuringFeature);
  }, [configuringFeature]);

  const openConfigureSheet = (feature: TenantFeatureConfigView) => {
    const resolved = resolveFeatureFields(feature);
    setConfiguringFeature(feature);
    setDraftEnabled(feature.configuredEnabled);
    setDraftSettings(buildInitialDraftSettings(feature, resolved));
    const emptySecrets: Record<string, string> = {};
    for (const field of resolved) {
      if (field.type === "secret") {
        emptySecrets[field.key] = "";
      }
    }
    setDraftSecrets(emptySecrets);
    setRevealedSecrets({});
    setClearSecretKeys([]);
    setFieldErrors({});
  };

  const handleToggle = (feature: TenantFeatureConfigView, checked: boolean) => {
    updateMutation.mutate({
      featureCode: feature.featureCode,
      enabled: checked,
    });
  };

  const handleResetDefaults = () => {
    if (!configuringFeature) return;
    setDraftSettings(buildDefaultDraftSettings(configuringFields));
    setFieldErrors({});
  };

  const handleSaveSheet = () => {
    if (!configuringFeature) return;
    const result = buildFeatureUpdatePayload({
      feature: configuringFeature,
      fields: configuringFields,
      enabled: draftEnabled,
      draftSettings,
      draftSecrets,
      clearSecretKeys,
    });

    if (!result.ok) {
      setFieldErrors(result.fieldErrors);
      toast.error("Periksa kembali parameter numerik yang tidak valid.");
      return;
    }

    setFieldErrors({});
    updateMutation.mutate(result.payload);
  };

  if (featuresQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      </div>
    );
  }

  if (featuresQuery.isError) {
    return (
      <Alert color="destructive" variant="soft">
        <AlertTitle className="text-sm">
          Gagal Memuat Konfigurasi Fitur IAM
        </AlertTitle>
        <AlertDescription className="text-xs">
          {featuresQuery.error instanceof Error
            ? featuresQuery.error.message
            : "Terjadi kesalahan saat mengambil daftar fitur aplikasi."}
        </AlertDescription>
      </Alert>
    );
  }

  const enabledCount = features.filter((f) => f.enabled).length;
  const allowedCount = features.filter(
    (f) => f.allowedInTier && f.status === "active",
  ).length;
  const attentionCount = features.filter(
    (f) => summaryByCode.get(f.featureCode)?.needsSetup,
  ).length;
  const lockedCount = features.filter(
    (f) =>
      !f.allowedInTier || f.status === "disabled" || f.status === "coming_soon",
  ).length;

  const pendingFeatureCode = updateMutation.isPending
    ? (updateMutation.variables?.featureCode ?? null)
    : null;

  const secretFields = configuringFields.filter((f) => f.type === "secret");
  const paramFields = configuringFields.filter((f) => f.type !== "secret");
  const activeConfiguringSummary = configuringFeature
    ? summaryByCode.get(configuringFeature.featureCode)
    : undefined;
  const sheetMissingRequiredSecrets = secretFields.filter((f) => {
    if (f.required === false) return false;
    const hasExisting = Boolean(configuringFeature?.secretsConfigured[f.key]);
    const markedClear = clearSecretKeys.includes(f.key);
    const hasDraft = (draftSecrets[f.key] ?? "").trim().length > 0;
    return (!hasExisting || markedClear) && !hasDraft;
  });

  return (
    <div className="space-y-5">
      {/* Header Summary Card */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary-soft-foreground">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-default-900">
              Fitur IAM Aplikasi
            </h2>
            <TenantTierBadge tierId={tierId} />
          </div>
          <p className="text-sm text-muted-foreground">
            Aktifkan modul autentikasi, sesuaikan parameter runtime, dan simpan
            secret terenkripsi AES-256-GCM per aplikasi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            color="success"
            variant="soft"
            className="tabular-nums text-xs"
          >
            Aktif {enabledCount}/{allowedCount}
          </Badge>

          {attentionCount > 0 && (
            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) =>
                  prev === "attention" ? "all" : "attention",
                )
              }
              className="cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Badge
                color="warning"
                variant={statusFilter === "attention" ? "filled" : "soft"}
                className="tabular-nums text-xs"
              >
                <AlertTriangle className="mr-1 h-3 w-3" />
                {attentionCount} Perlu Setup
              </Badge>
            </button>
          )}

          {lockedCount > 0 && (
            <Button asChild size="sm" variant="outline" color="secondary">
              <Link to="/tenants/$tenantId/billing" params={{ tenantId }}>
                Upgrade Paket
                <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Search + Status Quick Filters + Category Tabs */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama fitur, kode, atau deskripsi..."
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "Semua", count: features.length },
                { id: "active", label: "Aktif", count: enabledCount },
                {
                  id: "attention",
                  label: "Perlu Setup",
                  count: attentionCount,
                },
                { id: "locked", label: "Terkunci", count: lockedCount },
              ] as const
            ).map((item) => (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={statusFilter === item.id ? "default" : "outline"}
                color={statusFilter === item.id ? "primary" : "secondary"}
                className="h-8 px-2.5 text-xs tabular-nums"
                onClick={() => setStatusFilter(item.id)}
              >
                {item.label} ({item.count})
              </Button>
            ))}
          </div>
        </div>

        {/* Category Tabs matching PricingPlansMatrix */}
        <div
          role="tablist"
          aria-label="Filter kategori fitur IAM"
          className="flex flex-wrap items-center gap-2"
        >
          <Button
            type="button"
            role="tab"
            aria-selected={categoryFilter === "all"}
            size="sm"
            variant={categoryFilter === "all" ? "default" : "outline"}
            color={categoryFilter === "all" ? "primary" : "secondary"}
            className="h-8 text-xs tabular-nums"
            onClick={() => setCategoryFilter("all")}
          >
            Semua Kategori ({features.length})
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat.category}
              type="button"
              role="tab"
              aria-selected={categoryFilter === cat.category}
              size="sm"
              variant={categoryFilter === cat.category ? "default" : "outline"}
              color={categoryFilter === cat.category ? "primary" : "secondary"}
              className="h-8 text-xs tabular-nums"
              onClick={() => setCategoryFilter(cat.category)}
            >
              {cat.label} ({cat.count})
            </Button>
          ))}
        </div>
      </div>

      {/* Empty State or Uniform Grid */}
      {filteredFeatures.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <SlidersHorizontal className="h-8 w-8 text-muted-foreground/60" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-default-900">
                Tidak ada fitur yang cocok
              </p>
              <p className="text-xs text-muted-foreground">
                Ubah kata kunci pencarian, tab kategori, atau filter status
                untuk menampilkan fitur lain.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              color="secondary"
              onClick={() => {
                setSearch("");
                setCategoryFilter("all");
                setStatusFilter("all");
              }}
            >
              Reset Filter
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredFeatures.map((feature) => {
            const isUnavailable =
              feature.status === "disabled" || feature.status === "coming_soon";
            const isLocked = !feature.allowedInTier || isUnavailable;
            const isPendingThisCard =
              pendingFeatureCode === feature.featureCode;
            const catLabel =
              FEATURE_CATEGORY_META[
                feature.category as BetterAuthFeatureCategory
              ]?.label ?? feature.category;
            const catalogMeta = getFeatureCatalogMeta(feature.featureCode);
            const summary =
              summaryByCode.get(feature.featureCode) ??
              summarizeFeatureCardStatus(feature, features);
            const hasConfigurableFields = feature.availableSetting.length > 0;

            return (
              <Card
                key={feature.featureId}
                className={cn(
                  "flex h-full flex-col overflow-hidden transition-colors",
                  feature.enabled
                    ? "border-primary/40 bg-card"
                    : isLocked
                      ? "border-border/70 bg-surface-subtle/50"
                      : "bg-card",
                )}
              >
                <CardHeader className="mb-0 flex flex-row items-start justify-between gap-3 p-4 pb-2">
                  <div className="min-w-0 space-y-1.5">
                    <CardTitle className="text-sm font-semibold leading-snug text-default-900">
                      {feature.name}
                    </CardTitle>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {feature.status === "coming_soon" ? (
                        <Badge
                          color="warning"
                          variant="soft"
                          className="text-[10px]"
                        >
                          Segera Hadir
                        </Badge>
                      ) : feature.status === "disabled" ? (
                        <Badge
                          color="secondary"
                          variant="soft"
                          className="text-[10px]"
                        >
                          Dinonaktifkan
                        </Badge>
                      ) : !feature.allowedInTier ? (
                        <Badge
                          color="warning"
                          variant="outline"
                          className="text-[10px]"
                        >
                          <Lock className="mr-1 h-2.5 w-2.5" />
                          Terkunci
                        </Badge>
                      ) : (
                        <Badge
                          color={feature.enabled ? "success" : "secondary"}
                          variant="soft"
                          className="text-[10px]"
                        >
                          {feature.enabled ? "Aktif" : "Nonaktif"}
                        </Badge>
                      )}

                      {categoryFilter === "all" && (
                        <Badge
                          color="secondary"
                          variant="outline"
                          className="text-[10px]"
                        >
                          {catLabel}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <OwnerOnly>
                    <Switch
                      aria-label={`Toggle ${feature.name}`}
                      checked={feature.enabled}
                      disabled={isLocked || isPendingThisCard}
                      onCheckedChange={(checked) =>
                        handleToggle(feature, checked)
                      }
                    />
                  </OwnerOnly>
                </CardHeader>

                <CardContent className="flex-1 space-y-3 px-4 pb-3 pt-1">
                  <p className="line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-muted-foreground">
                    {catalogMeta?.description ??
                      `Modul ${feature.name} (${catLabel}).`}
                  </p>

                  {(summary.totalSecrets > 0 ||
                    summary.paramCount > 0 ||
                    (!isLocked && summary.missingDependencies.length > 0)) && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {summary.totalSecrets > 0 &&
                        (feature.enabled &&
                        summary.requiredMissingSecretKeys.length > 0 ? (
                          <Badge
                            color="warning"
                            variant="soft"
                            className="text-[10px]"
                          >
                            <KeyRound className="mr-1 h-3 w-3" />
                            Perlu secret wajib
                          </Badge>
                        ) : (
                          <Badge
                            color={
                              summary.configuredSecrets === summary.totalSecrets
                                ? "success"
                                : "secondary"
                            }
                            variant="soft"
                            className="tabular-nums text-[10px]"
                          >
                            <KeyRound className="mr-1 h-3 w-3" />
                            Secret {summary.configuredSecrets}/
                            {summary.totalSecrets}
                          </Badge>
                        ))}

                      {summary.paramCount > 0 && (
                        <Badge
                          color="secondary"
                          variant="outline"
                          className="tabular-nums text-[10px]"
                        >
                          {summary.paramCount} parameter
                        </Badge>
                      )}

                      {!isLocked &&
                        summary.missingDependencies.map((dep) => (
                          <Badge
                            key={dep.code}
                            color="warning"
                            variant="outline"
                            className="text-[10px]"
                          >
                            Butuh: {dep.name}
                          </Badge>
                        ))}
                    </div>
                  )}
                </CardContent>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/70 bg-surface-subtle/40 px-4 py-2.5">
                  <span className="truncate font-mono text-[11px] text-muted-foreground">
                    {feature.featureCode}
                  </span>

                  {!feature.allowedInTier && feature.status === "active" ? (
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      color="secondary"
                      className="h-7 px-2.5 text-xs"
                    >
                      <Link
                        to="/tenants/$tenantId/billing"
                        params={{ tenantId }}
                      >
                        Upgrade
                      </Link>
                    </Button>
                  ) : feature.status !== "active" ? (
                    <span className="text-[11px] text-muted-foreground">
                      {feature.status === "coming_soon"
                        ? "Segera hadir"
                        : "Dinonaktifkan"}
                    </span>
                  ) : !hasConfigurableFields ? (
                    <span className="text-[11px] text-muted-foreground">
                      Otomatis
                    </span>
                  ) : (
                    <OwnerOnly>
                      <Button
                        type="button"
                        size="sm"
                        variant={summary.needsSetup ? "default" : "outline"}
                        color={summary.needsSetup ? "primary" : "secondary"}
                        className="h-7 px-2.5 text-xs"
                        onClick={() => openConfigureSheet(feature)}
                      >
                        <Settings2 className="mr-1.5 h-3.5 w-3.5" />
                        Konfigurasi
                      </Button>
                    </OwnerOnly>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Configure Feature Settings & Secrets Sheet */}
      <Sheet
        open={Boolean(configuringFeature)}
        onOpenChange={(open) => {
          if (!open && !updateMutation.isPending) {
            setConfiguringFeature(null);
            setFieldErrors({});
          }
        }}
      >
        <SheetContent className="flex w-full flex-col overflow-y-auto sm:max-w-lg">
          {configuringFeature && (
            <>
              <SheetHeader className="space-y-2 border-b border-border pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <SheetTitle className="text-lg">
                    {configuringFeature.name}
                  </SheetTitle>
                  <Badge
                    color="secondary"
                    variant="outline"
                    className="text-[10px]"
                  >
                    {FEATURE_CATEGORY_META[
                      configuringFeature.category as BetterAuthFeatureCategory
                    ]?.label ?? configuringFeature.category}
                  </Badge>
                </div>
                <SheetDescription className="space-y-1 text-xs">
                  <span className="block text-muted-foreground">
                    {getFeatureCatalogMeta(configuringFeature.featureCode)
                      ?.description ?? configuringFeature.featureCode}
                  </span>
                  <span className="inline-block font-mono text-[11px] text-muted-foreground/80">
                    {configuringFeature.featureCode}
                  </span>
                </SheetDescription>
              </SheetHeader>

              <div className="flex-1 space-y-5 py-5">
                {/* Inline Feature Toggle */}
                <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-subtle p-3.5">
                  <div>
                    <div className="text-sm font-medium text-default-900">
                      Status Fitur di Tenant
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Aktifkan atau nonaktifkan fitur bersamaan dengan
                      konfigurasi.
                    </p>
                  </div>
                  <OwnerOnly>
                    <Switch
                      aria-label={`Status aktif ${configuringFeature.name}`}
                      checked={draftEnabled}
                      onCheckedChange={setDraftEnabled}
                    />
                  </OwnerOnly>
                </div>

                {/* Contextual Setup Warnings */}
                {draftEnabled &&
                  (sheetMissingRequiredSecrets.length > 0 ||
                    (activeConfiguringSummary?.missingDependencies.length ??
                      0) > 0) && (
                    <Alert color="warning" variant="soft">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle className="text-xs font-semibold">
                        Kelengkapan Konfigurasi Diperlukan
                      </AlertTitle>
                      <AlertDescription className="space-y-1 text-xs">
                        {sheetMissingRequiredSecrets.length > 0 && (
                          <p>
                            Secret wajib belum diisi:{" "}
                            {sheetMissingRequiredSecrets
                              .map((f) => f.label)
                              .join(", ")}
                            .
                          </p>
                        )}
                        {activeConfiguringSummary &&
                          activeConfiguringSummary.missingDependencies.length >
                            0 && (
                            <p>
                              Memerlukan fitur aktif:{" "}
                              {activeConfiguringSummary.missingDependencies
                                .map((d) => d.name)
                                .join(", ")}
                              .
                            </p>
                          )}
                      </AlertDescription>
                    </Alert>
                  )}

                {/* Encrypted Secrets Section */}
                {secretFields.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Kredensial & Secret (AES-256-GCM)
                      </h3>
                    </div>

                    <div className="space-y-3">
                      {secretFields.map((field) => {
                        const markedForClear = clearSecretKeys.includes(
                          field.key,
                        );
                        const isConfigured =
                          Boolean(
                            configuringFeature.secretsConfigured[field.key],
                          ) && !markedForClear;
                        const isRevealed = Boolean(revealedSecrets[field.key]);

                        return (
                          <div
                            key={field.key}
                            className="space-y-2 rounded-lg border border-border bg-card p-3.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <Label
                                  htmlFor={`tenant-sec-${field.key}`}
                                  className="text-xs font-medium"
                                >
                                  {field.label}
                                </Label>
                                <Badge
                                  color={
                                    field.required === false
                                      ? "secondary"
                                      : "warning"
                                  }
                                  variant="outline"
                                  className="h-4 px-1.5 text-[9px]"
                                >
                                  {field.required === false
                                    ? "Opsional"
                                    : "Wajib"}
                                </Badge>
                              </div>

                              {markedForClear ? (
                                <Badge
                                  color="destructive"
                                  variant="soft"
                                  className="text-[10px]"
                                >
                                  Akan dihapus
                                </Badge>
                              ) : isConfigured ? (
                                <Badge
                                  color="success"
                                  variant="soft"
                                  className="text-[10px]"
                                >
                                  <CheckCircle2 className="mr-1 h-3 w-3" />
                                  Terkonfigurasi
                                </Badge>
                              ) : (
                                <Badge
                                  color="secondary"
                                  variant="soft"
                                  className="text-[10px]"
                                >
                                  Belum diatur
                                </Badge>
                              )}
                            </div>

                            <div className="relative">
                              <Input
                                id={`tenant-sec-${field.key}`}
                                type={isRevealed ? "text" : "password"}
                                autoComplete="new-password"
                                className="pr-9 text-xs"
                                placeholder={
                                  isConfigured
                                    ? "•••••••• (kosongkan untuk mempertahankan)"
                                    : "Masukkan secret baru..."
                                }
                                value={draftSecrets[field.key] ?? ""}
                                onChange={(e) => {
                                  const nextVal = e.target.value;
                                  setDraftSecrets((prev) => ({
                                    ...prev,
                                    [field.key]: nextVal,
                                  }));
                                  if (nextVal.length > 0 && markedForClear) {
                                    setClearSecretKeys((prev) =>
                                      prev.filter((k) => k !== field.key),
                                    );
                                  }
                                }}
                              />
                              <button
                                type="button"
                                aria-label={
                                  isRevealed
                                    ? `Sembunyikan ${field.label}`
                                    : `Lihat ${field.label}`
                                }
                                onClick={() =>
                                  setRevealedSecrets((prev) => ({
                                    ...prev,
                                    [field.key]: !prev[field.key],
                                  }))
                                }
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                              >
                                {isRevealed ? (
                                  <EyeOff className="h-3.5 w-3.5" />
                                ) : (
                                  <Eye className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <p className="text-[11px] text-muted-foreground">
                                Nilai kosong mempertahankan secret yang
                                tersimpan.
                              </p>
                              {markedForClear ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  color="secondary"
                                  className="h-7 px-2 text-[11px]"
                                  onClick={() =>
                                    setClearSecretKeys((prev) =>
                                      prev.filter((k) => k !== field.key),
                                    )
                                  }
                                >
                                  Batal Hapus
                                </Button>
                              ) : isConfigured ? (
                                <OwnerOnly>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    color="destructive"
                                    className="h-7 px-2 text-[11px]"
                                    onClick={() =>
                                      setClearSecretKeys((prev) =>
                                        prev.includes(field.key)
                                          ? prev
                                          : [...prev, field.key],
                                      )
                                    }
                                  >
                                    <Trash2 className="mr-1 h-3 w-3" />
                                    Hapus
                                  </Button>
                                </OwnerOnly>
                              ) : null}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Runtime Parameters Section */}
                {paramFields.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Parameter Konfigurasi
                      </h3>
                    </div>

                    <div className="space-y-3">
                      {paramFields.map((field) => {
                        const val = draftSettings[field.key];
                        const errorMsg = fieldErrors[field.key];

                        if (field.type === "boolean") {
                          return (
                            <div
                              key={field.key}
                              className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
                            >
                              <div className="space-y-0.5">
                                <Label
                                  htmlFor={`tenant-cfg-${field.key}`}
                                  className="text-xs font-medium"
                                >
                                  {field.label}
                                </Label>
                                {field.description && (
                                  <p className="text-[11px] text-muted-foreground">
                                    {field.description}
                                  </p>
                                )}
                              </div>
                              <Switch
                                id={`tenant-cfg-${field.key}`}
                                checked={Boolean(val)}
                                onCheckedChange={(checked) =>
                                  setDraftSettings((prev) => ({
                                    ...prev,
                                    [field.key]: checked,
                                  }))
                                }
                              />
                            </div>
                          );
                        }

                        if (field.type === "select" && field.options?.length) {
                          return (
                            <div key={field.key} className="space-y-1.5">
                              <Label className="text-xs font-medium">
                                {field.label}
                                {field.required && (
                                  <span className="ml-1 text-destructive">
                                    *
                                  </span>
                                )}
                              </Label>
                              <Select
                                value={String(
                                  val ?? field.options[0]?.value ?? "",
                                )}
                                onValueChange={(nextVal) =>
                                  setDraftSettings((prev) => ({
                                    ...prev,
                                    [field.key]: nextVal,
                                  }))
                                }
                              >
                                <SelectTrigger className="h-9 text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {field.options.map((opt) => (
                                    <SelectItem
                                      key={opt.value}
                                      value={opt.value}
                                      className="text-xs"
                                    >
                                      {opt.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {field.description && (
                                <p className="text-[11px] text-muted-foreground">
                                  {field.description}
                                </p>
                              )}
                            </div>
                          );
                        }

                        return (
                          <div key={field.key} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <Label
                                htmlFor={`tenant-cfg-${field.key}`}
                                className="text-xs font-medium"
                              >
                                {field.label}
                                {field.required && (
                                  <span className="ml-1 text-destructive">
                                    *
                                  </span>
                                )}
                              </Label>
                              {field.type === "number" &&
                                field.defaultValue !== undefined && (
                                  <span className="tabular-nums text-[10px] text-muted-foreground">
                                    Default: {String(field.defaultValue)}
                                  </span>
                                )}
                            </div>
                            <Input
                              id={`tenant-cfg-${field.key}`}
                              type={field.type === "number" ? "number" : "text"}
                              className="h-9 text-xs"
                              placeholder={field.placeholder}
                              value={String(val ?? "")}
                              onChange={(e) => {
                                const rawVal = e.target.value;
                                setDraftSettings((prev) => ({
                                  ...prev,
                                  [field.key]:
                                    field.type === "number"
                                      ? rawVal === ""
                                        ? ""
                                        : Number(rawVal)
                                      : rawVal,
                                }));
                                if (errorMsg) {
                                  setFieldErrors((prev) => {
                                    const next = { ...prev };
                                    delete next[field.key];
                                    return next;
                                  });
                                }
                              }}
                            />
                            {errorMsg && (
                              <p className="text-[11px] text-destructive">
                                {errorMsg}
                              </p>
                            )}
                            {field.description && (
                              <p className="text-[11px] text-muted-foreground">
                                {field.description}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <SheetFooter className="gap-2 border-t border-border pt-4 sm:justify-between">
                {paramFields.length > 0 ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    color="secondary"
                    disabled={updateMutation.isPending}
                    onClick={handleResetDefaults}
                  >
                    <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                    Reset Default
                  </Button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    color="secondary"
                    disabled={updateMutation.isPending}
                    onClick={() => {
                      setConfiguringFeature(null);
                      setFieldErrors({});
                    }}
                  >
                    Batal
                  </Button>
                  <OwnerOnly>
                    <Button
                      type="button"
                      size="sm"
                      color="primary"
                      disabled={updateMutation.isPending}
                      onClick={handleSaveSheet}
                    >
                      {updateMutation.isPending && (
                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      )}
                      {updateMutation.isPending
                        ? "Menyimpan..."
                        : "Simpan Konfigurasi"}
                    </Button>
                  </OwnerOnly>
                </div>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
