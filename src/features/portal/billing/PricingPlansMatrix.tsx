import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouter } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Crown,
  Loader2,
  Minus,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  type PublicPricingFeature,
  type PublicPricingTier,
  getPublicPricingPlans,
} from "@/api/feature-tier-service";
import {
  type BillingCycle,
  type ChangePortalTenantPlanResult,
  changeMyTenantPlan,
  formatCurrency,
} from "@/api/tenant-service";
import {
  type BetterAuthFeatureCategory,
  FEATURE_CATEGORY_META,
} from "@/config/better-auth.config";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import {
  computeAnnualSavingsPercent,
  computePlanTransition,
  formatTierPriceLabel,
} from "@/features/portal/billing/pricing-helpers";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

export interface PricingPlansMatrixProps {
  mode: "tenant" | "public";
  tenantId?: string;
  currentTierId?: string;
  currentOAuthClientCount?: number;
  onPlanChanged?: (result: ChangePortalTenantPlanResult) => void;
}

const CATEGORY_ORDER: BetterAuthFeatureCategory[] = [
  "core",
  "authentication",
  "social",
  "authorization",
  "enterprise",
  "utility",
  "payments",
];

export function PricingPlansMatrix({
  mode,
  tenantId,
  currentTierId,
  currentOAuthClientCount,
  onPlanChanged,
}: PricingPlansMatrixProps) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [confirmTarget, setConfirmTarget] = useState<PublicPricingTier | null>(
    null,
  );
  const [changeNote, setChangeNote] = useState("");

  const catalogQuery = useQuery({
    queryKey: ["public-pricing-plans"],
    queryFn: getPublicPricingPlans,
  });

  const sortedTiers = useMemo<PublicPricingTier[]>(() => {
    return [...(catalogQuery.data?.tiers ?? [])].sort(
      (a, b) => a.sortOrder - b.sortOrder,
    );
  }, [catalogQuery.data?.tiers]);

  const activeFeatures = useMemo<PublicPricingFeature[]>(() => {
    return (catalogQuery.data?.features ?? []).filter(
      (f) => f.status !== "disabled",
    );
  }, [catalogQuery.data?.features]);

  const categories = useMemo<string[]>(() => {
    const present = new Set(activeFeatures.map((f) => f.category));
    const ordered = CATEGORY_ORDER.filter((cat) => present.has(cat));
    const extras = Array.from(present).filter(
      (cat) => !CATEGORY_ORDER.includes(cat as BetterAuthFeatureCategory),
    );
    return [...ordered, ...extras];
  }, [activeFeatures]);

  const groupedFeatures = useMemo(() => {
    const catsToShow =
      selectedCategory === "all"
        ? categories
        : categories.filter((c) => c === selectedCategory);
    return catsToShow
      .map((category) => ({
        category,
        meta: FEATURE_CATEGORY_META[category as BetterAuthFeatureCategory],
        items: activeFeatures.filter((f) => f.category === category),
      }))
      .filter((group) => group.items.length > 0);
  }, [activeFeatures, categories, selectedCategory]);

  const maxAnnualSavings = useMemo(() => {
    return sortedTiers.reduce((max, tier) => {
      const pct = computeAnnualSavingsPercent(
        tier.monthlyPrice,
        tier.yearlyPrice,
      );
      return pct > max ? pct : max;
    }, 0);
  }, [sortedTiers]);

  const changePlanMutation = useMutation({
    mutationFn: async ({
      tierId,
      note,
    }: {
      tierId: string;
      note?: string;
    }) => {
      if (!tenantId) {
        throw new Error("Tenant aktif tidak ditemukan.");
      }
      return changeMyTenantPlan(tenantId, {
        tierId,
        billingCycle,
        note,
      });
    },
    onSuccess: (res) => {
      if (tenantId) {
        void queryClient.invalidateQueries({
          queryKey: ["portal-tenant", tenantId],
        });
        void queryClient.invalidateQueries({
          queryKey: ["portal-tenant-overview", tenantId],
        });
        void queryClient.invalidateQueries({
          queryKey: ["portal-tenant-billing", tenantId],
        });
        void queryClient.invalidateQueries({
          queryKey: ["portal-tenant-features", tenantId],
        });
      }
      void router.invalidate();
      if (res.mode === "contact_sales") {
        toast.success(
          "Permintaan penawaran Enterprise telah dicatat ke tim sales.",
        );
      } else {
        toast.success(
          res.billingRecord.note || "Paket langganan tenant berhasil diperbarui.",
        );
      }
      setConfirmTarget(null);
      setChangeNote("");
      onPlanChanged?.(res);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal mengubah paket langganan.",
      );
    },
  });

  const handleSelectPlan = (tier: PublicPricingTier) => {
    if (mode === "public") {
      void navigate({ to: user ? "/tenants" : "/login" });
      return;
    }
    const transition = computePlanTransition(currentTierId, tier, sortedTiers);
    if (transition === "current") return;
    setChangeNote("");
    setConfirmTarget(tier);
  };

  if (catalogQuery.isLoading) {
    return (
      <Card>
        <CardContent className="space-y-4 p-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-80 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (catalogQuery.isError) {
    return (
      <Alert color="destructive" variant="soft">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Gagal Memuat Katalog Paket</AlertTitle>
        <AlertDescription>
          {catalogQuery.error instanceof Error
            ? catalogQuery.error.message
            : "Terjadi kesalahan saat mengambil daftar harga & fitur."}
        </AlertDescription>
      </Alert>
    );
  }

  const currentTier = sortedTiers.find((t) => t.tierId === currentTierId);
  const quotaBlocked =
    Boolean(confirmTarget) &&
    !confirmTarget!.isCustomPrice &&
    confirmTarget!.maxOAuthClients !== null &&
    currentOAuthClientCount !== undefined &&
    currentOAuthClientCount > confirmTarget!.maxOAuthClients;

  const estimatedBill = confirmTarget
    ? confirmTarget.isCustomPrice
      ? 0
      : billingCycle === "yearly"
        ? confirmTarget.yearlyPrice
        : confirmTarget.monthlyPrice
    : 0;

  return (
    <div className="space-y-5">
      {/* Header + Billing Cycle Switcher */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight text-default-900">
              {mode === "tenant"
                ? "Paket & Perbandingan Fitur"
                : "Harga Transparan untuk Setiap Skala Identitas"}
            </h2>
            {maxAnnualSavings > 0 && (
              <Badge color="success" variant="soft" className="text-xs">
                <Sparkles className="mr-1 h-3 w-3" />
                Hemat hingga {maxAnnualSavings}% tahunan
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {mode === "tenant"
              ? "Bandingkan kuota, modul autentikasi, dan ubah paket tenant sesuai kebutuhan aplikasi Anda."
              : "Mulai gratis dan tingkatkan kapasitas OAuth, keamanan enterprise, serta fitur IAM kapan saja."}
          </p>
        </div>

        {/* Bulanan / Tahunan Toggle */}
        <div
          role="group"
          aria-label="Siklus penagihan"
          className="inline-flex shrink-0 items-center rounded-lg border border-border bg-surface-subtle p-1"
        >
          <Button
            type="button"
            size="sm"
            variant={billingCycle === "monthly" ? "default" : "ghost"}
            color={billingCycle === "monthly" ? "primary" : "secondary"}
            className="h-8 px-3 text-xs"
            onClick={() => setBillingCycle("monthly")}
          >
            Bulanan
          </Button>
          <Button
            type="button"
            size="sm"
            variant={billingCycle === "yearly" ? "default" : "ghost"}
            color={billingCycle === "yearly" ? "primary" : "secondary"}
            className="h-8 px-3 text-xs"
            onClick={() => setBillingCycle("yearly")}
          >
            Tahunan
            {maxAnnualSavings > 0 && (
              <span className="ml-1.5 rounded bg-success-soft px-1.5 py-0.5 text-[10px] font-semibold text-success-soft-foreground">
                -{maxAnnualSavings}%
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant={selectedCategory === "all" ? "default" : "outline"}
          color={selectedCategory === "all" ? "primary" : "secondary"}
          className="h-8 text-xs"
          onClick={() => setSelectedCategory("all")}
        >
          Semua Kategori ({activeFeatures.length})
        </Button>
        {categories.map((category) => {
          const label =
            FEATURE_CATEGORY_META[category as BetterAuthFeatureCategory]
              ?.label ?? category;
          const count = activeFeatures.filter(
            (f) => f.category === category,
          ).length;
          return (
            <Button
              key={category}
              type="button"
              size="sm"
              variant={selectedCategory === category ? "default" : "outline"}
              color={selectedCategory === category ? "primary" : "secondary"}
              className="h-8 text-xs"
              onClick={() => setSelectedCategory(category)}
            >
              {label} ({count})
            </Button>
          );
        })}
      </div>

      {/* Unified Pricing Comparison Matrix (pricing46) */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border hover:bg-transparent">
                  <TableHead className="min-w-[250px] align-bottom bg-card p-5">
                    <div className="space-y-1">
                      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Matriks Kapasitas & Fitur
                      </div>
                      <p className="text-xs font-normal text-muted-foreground">
                        {sortedTiers.length} paket tersedia ·{" "}
                        {billingCycle === "yearly"
                          ? "Penagihan tahunan"
                          : "Penagihan bulanan"}
                      </p>
                    </div>
                  </TableHead>

                  {sortedTiers.map((tier) => {
                    const price = formatTierPriceLabel(tier, billingCycle);
                    const transition = computePlanTransition(
                      mode === "tenant" ? currentTierId : undefined,
                      tier,
                      sortedTiers,
                    );
                    const isCurrent = transition === "current";
                    const ctaText = isCurrent
                      ? "Paket Aktif"
                      : tier.ctaLabel ||
                        (transition === "contact_sales"
                          ? "Hubungi Sales"
                          : transition === "upgrade"
                            ? `Upgrade ke ${tier.name}`
                            : transition === "downgrade"
                              ? `Turun ke ${tier.name}`
                              : `Pilih ${tier.name}`);

                    return (
                      <TableHead
                        key={tier.tierId}
                        className={cn(
                          "min-w-[200px] align-top p-5 text-left transition-colors",
                          tier.isPopular &&
                            "border-t-2 border-t-primary bg-primary/[0.04]",
                        )}
                      >
                        <div className="flex h-full flex-col justify-between gap-4">
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-base font-bold text-default-900">
                                {tier.name}
                              </span>
                              {tier.isPopular && (
                                <Badge
                                  color="primary"
                                  variant="soft"
                                  className="text-[10px]"
                                >
                                  <Crown className="mr-1 h-3 w-3" />
                                  Paling Populer
                                </Badge>
                              )}
                              {isCurrent && (
                                <Badge
                                  color="success"
                                  variant="soft"
                                  className="text-[10px]"
                                >
                                  Paket Aktif
                                </Badge>
                              )}
                            </div>

                            <div>
                              <div className="flex items-baseline gap-1 tabular-nums">
                                <span className="text-2xl font-bold tracking-tight text-default-900">
                                  {price.primary}
                                </span>
                                {price.unitLabel && (
                                  <span className="text-xs font-medium text-muted-foreground">
                                    {price.unitLabel}
                                  </span>
                                )}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-normal text-muted-foreground">
                                <span>{price.secondary}</span>
                                {billingCycle === "yearly" &&
                                  price.savingsPercent > 0 && (
                                    <Badge
                                      color="success"
                                      variant="soft"
                                      className="h-4 px-1.5 text-[10px]"
                                    >
                                      Hemat {price.savingsPercent}%
                                    </Badge>
                                  )}
                              </div>
                            </div>

                            <p className="min-h-[2.25rem] text-xs font-normal leading-relaxed text-muted-foreground">
                              {tier.description ||
                                "Paket autentikasi terpusat untuk aplikasi Anda."}
                            </p>
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            className="w-full"
                            disabled={isCurrent}
                            color={
                              isCurrent
                                ? "secondary"
                                : tier.isPopular || transition === "upgrade"
                                  ? "primary"
                                  : "secondary"
                            }
                            variant={
                              isCurrent
                                ? "outline"
                                : tier.isPopular || transition === "upgrade"
                                  ? "default"
                                  : "outline"
                            }
                            onClick={() => handleSelectPlan(tier)}
                          >
                            {ctaText}
                            {!isCurrent && (
                              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                            )}
                          </Button>
                        </div>
                      </TableHead>
                    );
                  })}
                </TableRow>
              </TableHeader>

              <TableBody>
                {/* Kuota & Kapasitas Section */}
                <TableRow className="bg-surface-subtle hover:bg-surface-subtle">
                  <TableCell
                    colSpan={1 + sortedTiers.length}
                    className="py-2.5 text-xs font-semibold uppercase tracking-wider text-default-700"
                  >
                    Kuota & Kapasitas
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="py-3.5">
                    <div className="font-medium text-default-900">
                      Kuota OAuth Client
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Jumlah aplikasi OIDC / OAuth yang terhubung ke tenant
                    </div>
                  </TableCell>
                  {sortedTiers.map((tier) => (
                    <TableCell
                      key={tier.tierId}
                      className={cn(
                        "py-3.5 text-center text-xs font-semibold tabular-nums text-default-900",
                        tier.isPopular && "bg-primary/[0.04]",
                      )}
                    >
                      {tier.maxOAuthClients !== null
                        ? `Maks. ${tier.maxOAuthClients} client`
                        : "Tak terbatas"}
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell className="py-3.5">
                    <div className="font-medium text-default-900">
                      API Key Server
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Otorisasi machine-to-machine untuk backend aplikasi
                    </div>
                  </TableCell>
                  {sortedTiers.map((tier) => {
                    const hasApiKey = tier.featureCodes.includes("apiKey");
                    return (
                      <TableCell
                        key={tier.tierId}
                        className={cn(
                          "py-3.5 text-center",
                          tier.isPopular && "bg-primary/[0.04]",
                        )}
                      >
                        {hasApiKey ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                            <Check className="h-4 w-4" />
                            Tersedia
                          </span>
                        ) : (
                          <Minus className="mx-auto h-4 w-4 text-muted-foreground/45" />
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>

                {/* Feature Groups */}
                {groupedFeatures.map((group) => (
                  <FragmentGroup
                    key={group.category}
                    label={group.meta?.label ?? group.category}
                    description={group.meta?.description}
                    items={group.items}
                    tiers={sortedTiers}
                  />
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Tenant Plan Change Confirmation Dialog */}
      {mode === "tenant" && (
        <Dialog
          open={Boolean(confirmTarget)}
          onOpenChange={(open) => {
            if (!open && !changePlanMutation.isPending) {
              setConfirmTarget(null);
            }
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {confirmTarget?.isCustomPrice
                  ? `Hubungi Sales untuk ${confirmTarget.name}`
                  : `Konfirmasi Perubahan ke ${confirmTarget?.name ?? ""}`}
              </DialogTitle>
              <DialogDescription>
                {confirmTarget?.isCustomPrice
                  ? "Tim sales kami akan menyiapkan penawaran khusus tanpa mengubah paket aktif Anda saat ini."
                  : "Periksa ringkasan perubahan paket sebelum menerapkannya ke tenant Anda."}
              </DialogDescription>
            </DialogHeader>

            {confirmTarget && (
              <div className="space-y-4">
                <div className="rounded-lg border border-border bg-surface-subtle p-4 text-xs space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Transisi Paket</span>
                    <span className="font-semibold text-default-900">
                      {currentTier?.name ?? "Saat Ini"} → {confirmTarget.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Siklus Tagihan</span>
                    <span className="font-medium text-default-900">
                      {billingCycle === "yearly" ? "Tahunan" : "Bulanan"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">
                      Estimasi Tagihan
                    </span>
                    <span className="font-bold tabular-nums text-default-900">
                      {confirmTarget.isCustomPrice
                        ? "Penawaran Kustom"
                        : estimatedBill === 0
                          ? "Gratis"
                          : formatCurrency(estimatedBill, confirmTarget.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Status Billing</span>
                    <Badge
                      color={
                        confirmTarget.isCustomPrice || estimatedBill > 0
                          ? "warning"
                          : "success"
                      }
                      variant="soft"
                      className="text-[10px]"
                    >
                      {confirmTarget.isCustomPrice
                        ? "Permintaan Penawaran Sales"
                        : estimatedBill === 0
                          ? "Active (Gratis)"
                          : "Manual Invoice"}
                    </Badge>
                  </div>
                </div>

                {quotaBlocked && (
                  <Alert color="warning" variant="soft">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Kuota OAuth Client Melebihi Batas</AlertTitle>
                    <AlertDescription className="text-xs">
                      Tenant Anda saat ini memiliki{" "}
                      <span className="font-semibold tabular-nums">
                        {currentOAuthClientCount}
                      </span>{" "}
                      OAuth client, sedangkan paket {confirmTarget.name}{" "}
                      maksimal mengizinkan{" "}
                      <span className="font-semibold tabular-nums">
                        {confirmTarget.maxOAuthClients}
                      </span>{" "}
                      client. Hapus kelebihan OAuth client terlebih dahulu.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="plan-change-note" className="text-xs">
                    {confirmTarget.isCustomPrice
                      ? "Catatan Kebutuhan / Kontak (Opsional)"
                      : "Catatan Perubahan (Opsional)"}
                  </Label>
                  <Textarea
                    id="plan-change-note"
                    rows={3}
                    value={changeNote}
                    onChange={(e) => setChangeNote(e.target.value)}
                    placeholder={
                      confirmTarget.isCustomPrice
                        ? "Jelaskan estimasi pengguna, kebutuhan SSO/SCIM, atau nomor/email yang bisa dihubungi..."
                        : "Tambahkan catatan internal untuk riwayat billing..."
                    }
                  />
                </div>
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                color="secondary"
                disabled={changePlanMutation.isPending}
                onClick={() => setConfirmTarget(null)}
              >
                Batal
              </Button>
              <Button
                type="button"
                color="primary"
                disabled={quotaBlocked || changePlanMutation.isPending}
                onClick={() => {
                  if (!confirmTarget) return;
                  changePlanMutation.mutate({
                    tierId: confirmTarget.tierId,
                    note: changeNote.trim() || undefined,
                  });
                }}
              >
                {changePlanMutation.isPending && (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                )}
                {confirmTarget?.isCustomPrice
                  ? "Kirim Permintaan Sales"
                  : "Konfirmasi & Terapkan"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

function FragmentGroup({
  label,
  description,
  items,
  tiers,
}: {
  label: string;
  description?: string;
  items: PublicPricingFeature[];
  tiers: PublicPricingTier[];
}) {
  return (
    <>
      <TableRow className="bg-surface-subtle hover:bg-surface-subtle">
        <TableCell colSpan={1 + tiers.length} className="py-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-default-700">
              {label}
            </span>
            {description && (
              <span className="text-[11px] text-muted-foreground">
                {description}
              </span>
            )}
          </div>
        </TableCell>
      </TableRow>
      {items.map((feature) => (
        <TableRow key={feature.code}>
          <TableCell className="py-3">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-default-900">
                  {feature.name}
                </span>
                {feature.status === "coming_soon" && (
                  <Badge color="warning" variant="soft" className="text-[10px]">
                    Segera Hadir
                  </Badge>
                )}
              </div>
              {feature.description && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              )}
            </div>
          </TableCell>
          {tiers.map((tier) => {
            const included = tier.featureCodes.includes(feature.code);
            return (
              <TableCell
                key={tier.tierId}
                className={cn(
                  "py-3 text-center",
                  tier.isPopular && "bg-primary/[0.04]",
                )}
              >
                {included ? (
                  <span
                    className="mx-auto inline-flex h-6 w-6 items-center justify-center rounded-full bg-success-soft text-success-soft-foreground"
                    aria-label={`Termasuk di ${tier.name}`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                ) : (
                  <Minus
                    className="mx-auto h-4 w-4 text-muted-foreground/45"
                    aria-label={`Tidak tersedia di ${tier.name}`}
                  />
                )}
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </>
  );
}
