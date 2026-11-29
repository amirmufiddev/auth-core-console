import {
  type BillingRecordStatus,
  type TenantBillingStatus,
  type TenantStatus,
} from "@/api/tenant-service";
import { useTierLabel } from "@/hooks/use-tenant-tier-options";
import { Badge } from "@/components/ui/badge";

function BadgePrefix({ prefix }: { prefix?: string }) {
  if (!prefix) return null;
  return <span className="mr-1 opacity-75">{prefix}:</span>;
}

export function TenantStatusBadge({
  status,
  prefix,
}: {
  status: TenantStatus;
  prefix?: string;
}) {
  return (
    <Badge color={status === "active" ? "success" : "destructive"} variant="soft">
      <BadgePrefix prefix={prefix} />
      {status === "active" ? "Active" : "Suspended"}
    </Badge>
  );
}

const BILLING_STATUS_STYLE: Record<
  TenantBillingStatus,
  { color: string; label: string }
> = {
  active: { color: "success", label: "Active" },
  trialing: { color: "info", label: "Trialing" },
  past_due: { color: "warning", label: "Past Due" },
  suspended: { color: "destructive", label: "Suspended" },
  manual_invoice: { color: "secondary", label: "Manual Invoice" },
};

export function TenantBillingStatusBadge({
  status,
  prefix,
}: {
  status: TenantBillingStatus;
  prefix?: string;
}) {
  const cfg = BILLING_STATUS_STYLE[status] ?? {
    color: "secondary",
    label: status,
  };
  return (
    <Badge color={cfg.color} variant="outline">
      <BadgePrefix prefix={prefix} />
      {cfg.label}
    </Badge>
  );
}

const BILLING_RECORD_STYLE: Record<
  BillingRecordStatus,
  { color: string; label: string }
> = {
  paid: { color: "success", label: "Paid" },
  active: { color: "success", label: "Active" },
  trialing: { color: "info", label: "Trialing" },
  past_due: { color: "warning", label: "Past Due" },
  manual_invoice: { color: "secondary", label: "Manual Invoice" },
  void: { color: "destructive", label: "Void" },
};

export function BillingRecordStatusBadge({
  status,
}: {
  status: BillingRecordStatus;
}) {
  const cfg = BILLING_RECORD_STYLE[status] ?? {
    color: "secondary",
    label: status,
  };
  return (
    <Badge color={cfg.color} variant="soft">
      {cfg.label}
    </Badge>
  );
}

const TIER_COLORS: Record<string, string> = {
  tier_free: "secondary",
  tier_basic: "info",
  tier_business: "default",
  tier_enterprise: "tertiary",
};

export function TenantTierBadge({
  tierId,
  prefix,
}: {
  tierId: string;
  prefix?: string;
}) {
  const tierLabel = useTierLabel(tierId);
  return (
    <Badge color={TIER_COLORS[tierId] ?? "secondary"} variant="soft">
      <BadgePrefix prefix={prefix} />
      {tierLabel}
    </Badge>
  );
}
