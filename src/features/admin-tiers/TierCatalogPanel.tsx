import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Crown, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  type AdminTierRecord,
  adminDeleteTier,
} from "@/api/feature-tier-service";
import { formatCurrency } from "@/api/tenant-service";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Can } from "@/components/layout/Can";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function TierCatalogPanel(props: {
  tiers: AdminTierRecord[];
  onEdit: (tier: AdminTierRecord) => void;
  onCreate: () => void;
}) {
  const { tiers, onEdit, onCreate } = props;
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<AdminTierRecord | null>(
    null,
  );

  const sortedTiers = useMemo(() => {
    return [...tiers].sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) {
        return a.sortOrder - b.sortOrder;
      }
      return a.name.localeCompare(b.name, "id");
    });
  }, [tiers]);

  const deleteMutation = useMutation({
    mutationFn: (tierId: string) => adminDeleteTier(tierId),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ["admin-tiers"] });
      void queryClient.invalidateQueries({ queryKey: ["public-pricing-plans"] });
      toast.success(`Paket tier dihapus (catalog v${res.catalogVersion}).`);
      setDeleteTarget(null);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal menghapus paket tier.",
      );
    },
  });

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-base font-semibold">Katalog Tier</CardTitle>
          <CardDescription>
            Kelola metadata, harga, dan kuota paket langganan sebelum mengatur
            matriks fitur.
          </CardDescription>
        </div>
        <Can resource="tier" action="update">
          <Button type="button" color="primary" size="sm" onClick={onCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Tier
          </Button>
        </Can>
      </CardHeader>
      <CardContent className="p-0">
        {sortedTiers.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
            <p className="text-sm text-muted-foreground">Belum ada tier.</p>
            <Can resource="tier" action="update">
              <Button type="button" color="primary" size="sm" onClick={onCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Tambah Tier
              </Button>
            </Can>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead className="text-right">Urutan</TableHead>
                  <TableHead className="text-right">Bulan</TableHead>
                  <TableHead className="text-right">Tahun</TableHead>
                  <TableHead>Badge</TableHead>
                  <TableHead>Kuota OAuth</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedTiers.map((tier) => (
                  <TableRow key={tier.id}>
                    <TableCell className="font-medium text-default-900">
                      {tier.name}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {tier.code}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {tier.sortOrder}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-sm">
                      {tier.isCustomPrice
                        ? "—"
                        : formatCurrency(tier.monthlyPrice, tier.currency)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-sm">
                      {tier.isCustomPrice
                        ? "—"
                        : formatCurrency(tier.yearlyPrice, tier.currency)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {tier.isDefault && (
                          <Badge color="info" variant="soft" className="text-[10px]">
                            Default
                          </Badge>
                        )}
                        {tier.isPopular && (
                          <Badge
                            color="primary"
                            variant="soft"
                            className="text-[10px]"
                          >
                            <Crown className="mr-0.5 h-2.5 w-2.5" />
                            Populer
                          </Badge>
                        )}
                        {tier.isCustomPrice && (
                          <Badge
                            color="secondary"
                            variant="outline"
                            className="text-[10px]"
                          >
                            Harga kustom
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {tier.maxOAuthClients !== null &&
                      tier.maxOAuthClients !== undefined
                        ? tier.maxOAuthClients
                        : "Tanpa batas"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Can resource="tier" action="update">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            color="secondary"
                            onClick={() => onEdit(tier)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span className="sr-only">Ubah</span>
                          </Button>
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              color="destructive"
                              disabled={tier.isDefault}
                              onClick={() => setDeleteTarget(tier)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span className="sr-only">Hapus</span>
                            </Button>
                            {tier.isDefault && (
                              <span className="max-w-[140px] text-left text-[10px] leading-tight text-muted-foreground">
                                Pindahkan tier default sebelum menghapus paket
                                ini.
                              </span>
                            )}
                          </div>
                        </div>
                      </Can>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) {
            setDeleteTarget(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus paket tier?</AlertDialogTitle>
            <AlertDialogDescription>
              Paket &quot;{deleteTarget?.name}&quot; akan dihapus dari katalog.
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel color="secondary" variant="outline">
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              color="destructive"
              disabled={deleteMutation.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (!deleteTarget) return;
                deleteMutation.mutate(deleteTarget.id);
              }}
            >
              {deleteMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}