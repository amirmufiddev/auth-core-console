import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Crown,
  Layers,
  Loader2,
  Pencil,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import {
  type AdminFeatureRecord,
  type AdminTierRecord,
  type AuthFeatureStatus,
  type UpdateTierPricingPayload,
  adminListFeatures,
  adminListTiers,
  adminUpdateFeatureStatus,
  adminUpdateTierFeatures,
  adminUpdateTierPricing,
} from "@/api/feature-tier-service";
import { formatCurrency } from "@/api/tenant-service";
import {
  type BetterAuthFeatureCategory,
  FEATURE_CATEGORY_META,
} from "@/config/better-auth.config";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Can } from "@/components/layout/Can";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

const STATUS_BADGE_MAP: Record<
  AuthFeatureStatus,
  { label: string; color: "success" | "secondary" | "warning" }
> = {
  active: { label: "Active", color: "success" },
  disabled: { label: "Disabled", color: "secondary" },
  coming_soon: { label: "Coming Soon", color: "warning" },
};

export function AdminFeatureTierMatrixPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | AuthFeatureStatus>(
    "all",
  );

  // Draft map: tierId -> Set<featureId>
  const [draftTierFeatures, setDraftTierFeatures] = useState<
    Record<string, string[]>
  >({});

  const [editingTier, setEditingTier] = useState<AdminTierRecord | null>(null);
  const [pricingDraft, setPricingDraft] = useState({
    name: "",
    description: "",
    monthlyPrice: "0",
    yearlyPrice: "0",
    currency: "IDR",
    maxOAuthClients: "",
    ctaLabel: "",
    isPopular: false,
    isCustomPrice: false,
  });

  const openPricingModal = (tier: AdminTierRecord) => {
    setPricingDraft({
      name: tier.name,
      description: tier.description ?? "",
      monthlyPrice: String(tier.monthlyPrice),
      yearlyPrice: String(tier.yearlyPrice),
      currency: tier.currency || "IDR",
      maxOAuthClients:
        tier.maxOAuthClients !== null && tier.maxOAuthClients !== undefined
          ? String(tier.maxOAuthClients)
          : "",
      ctaLabel: tier.ctaLabel ?? "",
      isPopular: tier.isPopular,
      isCustomPrice: tier.isCustomPrice,
    });
    setEditingTier(tier);
  };

  const featuresQuery = useQuery({
    queryKey: ["admin-features"],
    queryFn: adminListFeatures,
  });

  const tiersQuery = useQuery({
    queryKey: ["admin-tiers"],
    queryFn: adminListTiers,
  });

  const sortedTiers = useMemo<AdminTierRecord[]>(() => {
    return [...(tiersQuery.data ?? [])].sort(
      (a, b) => a.sortOrder - b.sortOrder,
    );
  }, [tiersQuery.data]);

  useEffect(() => {
    if (tiersQuery.data) {
      const initial: Record<string, string[]> = {};
      for (const tier of tiersQuery.data) {
        initial[tier.id] = [...tier.featureIds];
      }
      setDraftTierFeatures(initial);
    }
  }, [tiersQuery.data]);

  const dirtyTierIds = useMemo(() => {
    const dirty: string[] = [];
    for (const tier of sortedTiers) {
      const orig = new Set(tier.featureIds);
      const draft = new Set(draftTierFeatures[tier.id] ?? tier.featureIds);
      if (orig.size !== draft.size) {
        dirty.push(tier.id);
        continue;
      }
      for (const id of orig) {
        if (!draft.has(id)) {
          dirty.push(tier.id);
          break;
        }
      }
    }
    return dirty;
  }, [sortedTiers, draftTierFeatures]);

  const updateStatusMutation = useMutation({
    mutationFn: ({
      featureId,
      status,
    }: {
      featureId: string;
      status: AuthFeatureStatus;
    }) => adminUpdateFeatureStatus(featureId, status),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ["admin-features"] });
      toast.success(
        `Status '${res.feature.name}' diubah ke ${res.feature.status} (catalog v${res.catalogVersion}).`,
      );
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal mengubah status fitur.",
      );
    },
  });

  const saveMatrixMutation = useMutation({
    mutationFn: async (tierIdsToSave: string[]) => {
      const results = await Promise.all(
        tierIdsToSave.map((tierId) =>
          adminUpdateTierFeatures(tierId, draftTierFeatures[tierId] ?? []),
        ),
      );
      return results;
    },
    onSuccess: (results) => {
      void queryClient.invalidateQueries({ queryKey: ["admin-tiers"] });
      void queryClient.invalidateQueries({ queryKey: ["public-pricing-plans"] });
      const latestVersion = results[results.length - 1]?.catalogVersion ?? 0;
      toast.success(
        `Matriks ${results.length} tier berhasil disimpan (catalog v${latestVersion}).`,
      );
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan matriks tier.",
      );
    },
  });

  const updatePricingMutation = useMutation({
    mutationFn: ({
      tierId,
      payload,
    }: {
      tierId: string;
      payload: UpdateTierPricingPayload;
    }) => adminUpdateTierPricing(tierId, payload),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ["admin-tiers"] });
      void queryClient.invalidateQueries({ queryKey: ["public-pricing-plans"] });
      toast.success(
        `Harga & kuota paket '${res.tier.name}' disimpan (catalog v${res.catalogVersion}).`,
      );
      setEditingTier(null);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui harga paket tier.",
      );
    },
  });

  const features = useMemo(
    () => featuresQuery.data ?? [],
    [featuresQuery.data],
  );
  const filteredFeatures = useMemo<AdminFeatureRecord[]>(() => {
    return features.filter((f) => {
      if (categoryFilter !== "all" && f.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== "all" && f.status !== statusFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          f.name.toLowerCase().includes(q) ||
          f.code.toLowerCase().includes(q) ||
          f.packageName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [features, categoryFilter, statusFilter, search]);

  const toggleTierFeature = (
    tierId: string,
    featureId: string,
    checked: boolean,
  ) => {
    setDraftTierFeatures((prev) => {
      const current = new Set(prev[tierId] ?? []);
      if (checked) {
        current.add(featureId);
      } else {
        current.delete(featureId);
      }
      return {
        ...prev,
        [tierId]: Array.from(current),
      };
    });
  };

  const resetDraft = () => {
    if (!tiersQuery.data) return;
    const initial: Record<string, string[]> = {};
    for (const tier of tiersQuery.data) {
      initial[tier.id] = [...tier.featureIds];
    }
    setDraftTierFeatures(initial);
  };

  if (featuresQuery.isError || tiersQuery.isError) {
    const err = featuresQuery.error ?? tiersQuery.error;
    return (
      <Alert color="destructive" variant="soft">
        <AlertTitle>Gagal Memuat Matriks Fitur & Tier</AlertTitle>
        <AlertDescription>
          {err instanceof Error
            ? err.message
            : "Pastikan Anda memiliki izin operator platform (tier:update)."}
        </AlertDescription>
      </Alert>
    );
  }

  const activeCount = features.filter((f) => f.status === "active").length;
  const disabledCount = features.filter((f) => f.status === "disabled").length;
  const comingSoonCount = features.filter(
    (f) => f.status === "coming_soon",
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-default-900">
            Feature & Tier Matrix (Operator)
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Kelola status ketersediaan fitur katalog dan hak akses fitur per
            tier langganan secara real-time.
          </p>
        </div>

        <Can resource="tier" action="update">
          <div className="flex flex-wrap items-center gap-2">
            {dirtyTierIds.length > 0 && (
              <Button
                type="button"
                variant="outline"
                color="secondary"
                onClick={resetDraft}
                disabled={saveMatrixMutation.isPending}
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset ({dirtyTierIds.length} tier)
              </Button>
            )}
            <Button
              type="button"
              color="primary"
              disabled={
                dirtyTierIds.length === 0 || saveMatrixMutation.isPending
              }
              onClick={() => saveMatrixMutation.mutate(dirtyTierIds)}
            >
              <Save className="mr-2 h-4 w-4" />
              {saveMatrixMutation.isPending
                ? "Menyimpan..."
                : dirtyTierIds.length > 0
                  ? `Simpan Matriks (${dirtyTierIds.length} Tier)`
                  : "Matriks Tersimpan"}
            </Button>
          </div>
        </Can>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Total Fitur Katalog</span>
              <SlidersHorizontal className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-2 text-2xl font-bold text-default-900">
              {features.length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Active</span>
              <CheckCircle2 className="h-4 w-4 text-success" />
            </div>
            <div className="mt-2 text-2xl font-bold text-success">
              {activeCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Coming Soon / Disabled</span>
              <Layers className="h-4 w-4 text-warning" />
            </div>
            <div className="mt-2 text-2xl font-bold text-default-900">
              {comingSoonCount} / {disabledCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Total Tier</span>
              <Layers className="h-4 w-4 text-info" />
            </div>
            <div className="mt-2 text-2xl font-bold text-default-900">
              {sortedTiers.length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau kode fitur..."
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-9 w-44" size="sm">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kategori</SelectItem>
                {(
                  Object.keys(
                    FEATURE_CATEGORY_META,
                  ) as BetterAuthFeatureCategory[]
                ).map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {FEATURE_CATEGORY_META[cat].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={statusFilter}
              onValueChange={(val) =>
                setStatusFilter(val as "all" | AuthFeatureStatus)
              }
            >
              <SelectTrigger className="h-9 w-40" size="sm">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="coming_soon">Coming Soon</SelectItem>
                <SelectItem value="disabled">Disabled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Matrix Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Matriks Fitur & Tier ({filteredFeatures.length})
          </CardTitle>
          <CardDescription>
            Perubahan status fitur langsung menginvalidasi catalogVersion.
            Centang kolom tier lalu klik Simpan Matriks untuk memperbarui hak
            akses tier.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {featuresQuery.isLoading || tiersQuery.isLoading ? (
            <div className="space-y-3 p-6">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[240px]">Fitur</TableHead>
                    <TableHead className="min-w-[130px]">Kategori</TableHead>
                    <TableHead className="min-w-[160px]">Status</TableHead>
                    {sortedTiers.map((tier) => {
                      const count = (
                        draftTierFeatures[tier.id] ?? tier.featureIds
                      ).length;
                      const isDirty = dirtyTierIds.includes(tier.id);
                      const priceSummary = tier.isCustomPrice
                        ? "Harga Kustom"
                        : tier.monthlyPrice === 0
                          ? "Gratis"
                          : `${formatCurrency(tier.monthlyPrice, tier.currency)}/bln`;
                      return (
                        <TableHead
                          key={tier.id}
                          className="min-w-[140px] text-center align-top py-3"
                        >
                          <div className="flex flex-col items-center gap-1">
                            <div className="flex flex-wrap items-center justify-center gap-1">
                              <span className="font-semibold text-default-900">
                                {tier.name}
                              </span>
                              {tier.isPopular && (
                                <Badge
                                  color="primary"
                                  variant="soft"
                                  className="h-4 px-1.5 text-[9px]"
                                >
                                  <Crown className="mr-0.5 h-2.5 w-2.5" />
                                  Populer
                                </Badge>
                              )}
                            </div>
                            <span className="tabular-nums text-[11px] font-medium text-default-800">
                              {priceSummary}
                            </span>
                            <span className="text-[10px] font-normal text-muted-foreground">
                              {tier.maxOAuthClients !== null &&
                              tier.maxOAuthClients !== undefined
                                ? `Maks. ${tier.maxOAuthClients} OAuth`
                                : "Unlimited OAuth"}{" "}
                              · {count} fitur{isDirty ? " *" : ""}
                            </span>
                            <Can resource="tier" action="update">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                color="secondary"
                                className="mt-0.5 h-6 px-2 text-[10px]"
                                onClick={() => openPricingModal(tier)}
                              >
                                <Pencil className="mr-1 h-2.5 w-2.5" />
                                Atur Harga
                              </Button>
                            </Can>
                          </div>
                        </TableHead>
                      );
                    })}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFeatures.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={3 + sortedTiers.length}
                        className="py-8 text-center text-sm text-muted-foreground"
                      >
                        Tidak ada fitur yang cocok dengan filter.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredFeatures.map((feature) => {
                      const statusMeta = STATUS_BADGE_MAP[feature.status];
                      const catLabel =
                        FEATURE_CATEGORY_META[
                          feature.category as BetterAuthFeatureCategory
                        ]?.label ?? feature.category;

                      return (
                        <TableRow key={feature.id}>
                          <TableCell>
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-default-900">
                                  {feature.name}
                                </span>
                                <Badge
                                  color={statusMeta.color}
                                  variant="soft"
                                  className="text-[10px]"
                                >
                                  {statusMeta.label}
                                </Badge>
                              </div>
                              <div className="font-mono text-[11px] text-muted-foreground">
                                {feature.code}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              color="secondary"
                              variant="outline"
                              className="text-[10px]"
                            >
                              {catLabel}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Can resource="tier" action="update">
                              <Select
                                value={feature.status}
                                disabled={updateStatusMutation.isPending}
                                onValueChange={(val) =>
                                  updateStatusMutation.mutate({
                                    featureId: feature.id,
                                    status: val as AuthFeatureStatus,
                                  })
                                }
                              >
                                <SelectTrigger className="h-8 w-36" size="sm">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="active">Active</SelectItem>
                                  <SelectItem value="coming_soon">
                                    Coming Soon
                                  </SelectItem>
                                  <SelectItem value="disabled">
                                    Disabled
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </Can>
                          </TableCell>
                          {sortedTiers.map((tier) => {
                            const checked = (
                              draftTierFeatures[tier.id] ?? tier.featureIds
                            ).includes(feature.id);
                            return (
                              <TableCell key={tier.id} className="text-center">
                                <div className="flex justify-center">
                                  <Checkbox
                                    aria-label={`${feature.name} di tier ${tier.name}`}
                                    checked={checked}
                                    onCheckedChange={(val) =>
                                      toggleTierFeature(
                                        tier.id,
                                        feature.id,
                                        Boolean(val),
                                      )
                                    }
                                  />
                                </div>
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(editingTier)}
        onOpenChange={(open) => {
          if (!open && !updatePricingMutation.isPending) {
            setEditingTier(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Atur Harga & Kuota — {editingTier?.name ?? ""}
            </DialogTitle>
            <DialogDescription>
              Perubahan langsung tercermin pada halaman pricing publik dan portal
              billing aplikasi.
            </DialogDescription>
          </DialogHeader>

          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!editingTier) return;
              const monthlyPrice = Math.max(
                0,
                Number.parseInt(pricingDraft.monthlyPrice || "0", 10) || 0,
              );
              const yearlyPrice = Math.max(
                0,
                Number.parseInt(pricingDraft.yearlyPrice || "0", 10) || 0,
              );
              const rawQuota = pricingDraft.maxOAuthClients.trim();
              const maxOAuthClients =
                rawQuota === ""
                  ? null
                  : Math.max(1, Number.parseInt(rawQuota, 10) || 1);

              updatePricingMutation.mutate({
                tierId: editingTier.id,
                payload: {
                  name: pricingDraft.name.trim() || editingTier.name,
                  description: pricingDraft.description.trim() || null,
                  monthlyPrice,
                  yearlyPrice,
                  currency:
                    pricingDraft.currency.trim().toUpperCase() || "IDR",
                  maxOAuthClients,
                  ctaLabel: pricingDraft.ctaLabel.trim() || null,
                  isPopular: pricingDraft.isPopular,
                  isCustomPrice: pricingDraft.isCustomPrice,
                },
              });
            }}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="tier-pricing-name">Nama Paket</Label>
                <Input
                  id="tier-pricing-name"
                  value={pricingDraft.name}
                  onChange={(e) =>
                    setPricingDraft((p) => ({ ...p, name: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tier-pricing-cta">Label CTA</Label>
                <Input
                  id="tier-pricing-cta"
                  value={pricingDraft.ctaLabel}
                  onChange={(e) =>
                    setPricingDraft((p) => ({ ...p, ctaLabel: e.target.value }))
                  }
                  placeholder="Pilih Business"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tier-pricing-desc">Deskripsi</Label>
              <Textarea
                id="tier-pricing-desc"
                rows={2}
                value={pricingDraft.description}
                onChange={(e) =>
                  setPricingDraft((p) => ({ ...p, description: e.target.value }))
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="tier-pricing-monthly">Harga Bulanan</Label>
                <Input
                  id="tier-pricing-monthly"
                  type="number"
                  min={0}
                  disabled={pricingDraft.isCustomPrice}
                  value={pricingDraft.monthlyPrice}
                  onChange={(e) =>
                    setPricingDraft((p) => ({
                      ...p,
                      monthlyPrice: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tier-pricing-yearly">Harga Tahunan</Label>
                <Input
                  id="tier-pricing-yearly"
                  type="number"
                  min={0}
                  disabled={pricingDraft.isCustomPrice}
                  value={pricingDraft.yearlyPrice}
                  onChange={(e) =>
                    setPricingDraft((p) => ({
                      ...p,
                      yearlyPrice: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tier-pricing-currency">Mata Uang</Label>
                <Input
                  id="tier-pricing-currency"
                  maxLength={6}
                  value={pricingDraft.currency}
                  onChange={(e) =>
                    setPricingDraft((p) => ({ ...p, currency: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tier-pricing-quota">
                Maks. OAuth Client (kosongkan = tak terbatas)
              </Label>
              <Input
                id="tier-pricing-quota"
                type="number"
                min={1}
                value={pricingDraft.maxOAuthClients}
                onChange={(e) =>
                  setPricingDraft((p) => ({
                    ...p,
                    maxOAuthClients: e.target.value,
                  }))
                }
                placeholder="Tak terbatas"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex items-center justify-between rounded-lg border border-border bg-surface-subtle p-3 text-xs cursor-pointer">
                <div>
                  <div className="font-medium text-default-900">
                    Paling Populer
                  </div>
                  <div className="text-muted-foreground">
                    Highlight di tabel harga
                  </div>
                </div>
                <Switch
                  checked={pricingDraft.isPopular}
                  onCheckedChange={(checked) =>
                    setPricingDraft((p) => ({ ...p, isPopular: checked }))
                  }
                />
              </label>

              <label className="flex items-center justify-between rounded-lg border border-border bg-surface-subtle p-3 text-xs cursor-pointer">
                <div>
                  <div className="font-medium text-default-900">
                    Harga Kustom
                  </div>
                  <div className="text-muted-foreground">
                    Mode Hubungi Sales
                  </div>
                </div>
                <Switch
                  checked={pricingDraft.isCustomPrice}
                  onCheckedChange={(checked) =>
                    setPricingDraft((p) => ({ ...p, isCustomPrice: checked }))
                  }
                />
              </label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                color="secondary"
                disabled={updatePricingMutation.isPending}
                onClick={() => setEditingTier(null)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                color="primary"
                disabled={updatePricingMutation.isPending}
              >
                {updatePricingMutation.isPending && (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                )}
                Simpan Harga
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
