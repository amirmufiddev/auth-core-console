import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  type AdminTierRecord,
  type CreateTierPayload,
  type UpdateTierPricingPayload,
  adminCreateTier,
  adminUpdateTierPricing,
} from "@/api/feature-tier-service";
import { Button } from "@/components/ui/button";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export function TierFormDialog(props: {
  open: boolean;
  mode: "create" | "edit";
  tier: AdminTierRecord | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { open, mode, tier, onOpenChange } = props;
  const queryClient = useQueryClient();

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [monthlyPrice, setMonthlyPrice] = useState("0");
  const [yearlyPrice, setYearlyPrice] = useState("0");
  const [currency, setCurrency] = useState("IDR");
  const [maxOAuthClients, setMaxOAuthClients] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [isPopular, setIsPopular] = useState(false);
  const [isCustomPrice, setIsCustomPrice] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (mode === "edit" && tier) {
      setName(tier.name);
      setDescription(tier.description ?? "");
      setSortOrder(String(tier.sortOrder));
      setMonthlyPrice(String(tier.monthlyPrice));
      setYearlyPrice(String(tier.yearlyPrice));
      setCurrency(tier.currency || "IDR");
      setMaxOAuthClients(
        tier.maxOAuthClients !== null && tier.maxOAuthClients !== undefined
          ? String(tier.maxOAuthClients)
          : "",
      );
      setCtaLabel(tier.ctaLabel ?? "");
      setIsDefault(tier.isDefault);
      setIsPopular(tier.isPopular);
      setIsCustomPrice(tier.isCustomPrice);
    } else if (mode === "create") {
      setCode("");
      setName("");
      setDescription("");
      setSortOrder("");
      setMonthlyPrice("0");
      setYearlyPrice("0");
      setCurrency("IDR");
      setMaxOAuthClients("");
      setCtaLabel("");
      setIsDefault(false);
      setIsPopular(false);
      setIsCustomPrice(false);
    }
  }, [open, mode, tier]);

  const createMutation = useMutation({
    mutationFn: (payload: CreateTierPayload) => adminCreateTier(payload),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ["admin-tiers"] });
      void queryClient.invalidateQueries({ queryKey: ["public-pricing-plans"] });
      toast.success(
        `Paket tier '${res.tier.name}' dibuat (catalog v${res.catalogVersion}).`,
      );
      onOpenChange(false);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal membuat paket tier.",
      );
    },
  });

  const updateMutation = useMutation({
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
        `Paket tier '${res.tier.name}' disimpan (catalog v${res.catalogVersion}).`,
      );
      onOpenChange(false);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal memperbarui paket tier.",
      );
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const buildPricingFields = () => {
    const monthly = Math.max(
      0,
      Number.parseInt(monthlyPrice || "0", 10) || 0,
    );
    const yearly = Math.max(0, Number.parseInt(yearlyPrice || "0", 10) || 0);
    const rawQuota = maxOAuthClients.trim();
    const quota =
      rawQuota === ""
        ? null
        : Math.max(1, Number.parseInt(rawQuota, 10) || 1);
    const base = {
      name: name.trim(),
      description: description.trim() || null,
      isDefault,
      monthlyPrice: monthly,
      yearlyPrice: yearly,
      currency: currency.trim().toUpperCase() || "IDR",
      maxOAuthClients: quota,
      ctaLabel: ctaLabel.trim() || null,
      isPopular,
      isCustomPrice,
    };

    const trimmedOrder = sortOrder.trim();
    if (mode === "edit" || trimmedOrder !== "") {
      const order = Math.max(0, Number.parseInt(trimmedOrder || "0", 10) || 0);
      return { ...base, sortOrder: order };
    }

    return base;
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !isPending) {
          onOpenChange(false);
        } else if (next) {
          onOpenChange(true);
        }
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Tambah Paket Tier" : "Ubah Paket Tier"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Buat paket langganan baru. Matriks fitur bisa diatur setelah tier dibuat."
              : "Perubahan langsung tercermin pada halaman pricing publik dan portal billing."}
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const fields = buildPricingFields();
            if (mode === "create") {
              const tierCode = code.trim().toLowerCase();
              if (!tierCode) {
                toast.error("Kode tier wajib diisi.");
                return;
              }
              if (!fields.name) {
                toast.error("Nama paket wajib diisi.");
                return;
              }
              createMutation.mutate({
                code: tierCode,
                ...fields,
              });
              return;
            }
            if (!tier) return;
            if (!fields.name) {
              toast.error("Nama paket wajib diisi.");
              return;
            }
            updateMutation.mutate({
              tierId: tier.id,
              payload: fields,
            });
          }}
        >
          {mode === "create" ? (
            <div className="space-y-1.5">
              <Label htmlFor="tier-form-code">Kode Tier</Label>
              <Input
                id="tier-form-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="business"
                className="font-mono"
                required
              />
              <p className="text-[11px] text-muted-foreground">
                Huruf kecil, angka, dan underscore. Tidak dapat diubah setelah
                dibuat.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label>Kode Tier</Label>
              <p className="font-mono text-sm text-default-900">
                {tier?.code ?? "—"}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="tier-form-name">Nama Paket</Label>
              <Input
                id="tier-form-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tier-form-sort">Urutan</Label>
              <Input
                id="tier-form-sort"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tier-form-cta">Label CTA</Label>
            <Input
              id="tier-form-cta"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="Pilih Business"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tier-form-desc">Deskripsi</Label>
            <Textarea
              id="tier-form-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="tier-form-monthly">Harga Bulanan</Label>
              <Input
                id="tier-form-monthly"
                type="number"
                min={0}
                disabled={isCustomPrice}
                value={monthlyPrice}
                onChange={(e) => setMonthlyPrice(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tier-form-yearly">Harga Tahunan</Label>
              <Input
                id="tier-form-yearly"
                type="number"
                min={0}
                disabled={isCustomPrice}
                value={yearlyPrice}
                onChange={(e) => setYearlyPrice(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tier-form-currency">Mata Uang</Label>
              <Input
                id="tier-form-currency"
                maxLength={6}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tier-form-quota">
              Maks. OAuth Client (kosongkan = tak terbatas)
            </Label>
            <Input
              id="tier-form-quota"
              type="number"
              min={1}
              value={maxOAuthClients}
              onChange={(e) => setMaxOAuthClients(e.target.value)}
              placeholder="Tak terbatas"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="flex items-center justify-between rounded-lg border border-border bg-surface-subtle p-3 text-xs cursor-pointer">
              <div>
                <div className="font-medium text-default-900">Default</div>
                <div className="text-muted-foreground">Tier bawaan tenant</div>
              </div>
              <Switch
                checked={isDefault}
                onCheckedChange={setIsDefault}
              />
            </label>

            <label className="flex items-center justify-between rounded-lg border border-border bg-surface-subtle p-3 text-xs cursor-pointer">
              <div>
                <div className="font-medium text-default-900">Populer</div>
                <div className="text-muted-foreground">Highlight di pricing</div>
              </div>
              <Switch checked={isPopular} onCheckedChange={setIsPopular} />
            </label>

            <label className="flex items-center justify-between rounded-lg border border-border bg-surface-subtle p-3 text-xs cursor-pointer">
              <div>
                <div className="font-medium text-default-900">Harga Kustom</div>
                <div className="text-muted-foreground">Mode Hubungi Sales</div>
              </div>
              <Switch
                checked={isCustomPrice}
                onCheckedChange={setIsCustomPrice}
              />
            </label>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              color="secondary"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" color="primary" disabled={isPending}>
              {isPending && (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              )}
              {mode === "create" ? "Buat Tier" : "Simpan Perubahan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}