import { Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { BetterAuthFeatureId } from "@/config/better-auth.config";
import { useAuthConfigStore } from "@/stores/useAuthConfigStore";

export function FeatureBadge({
  featureId,
  badge,
  active = false,
}: {
  featureId?: BetterAuthFeatureId;
  badge?: string;
  active?: boolean;
}) {
  const features = useAuthConfigStore((s) => s.features);
  const featureEnabled = featureId ? Boolean(features[featureId]?.enabled) : true;

  if (!featureEnabled) {
    return (
      <Badge color="warning" variant="soft" className="px-1.5 py-0 text-[10px]">
        <Lock className="mr-1 h-2.5 w-2.5" />
        Off
      </Badge>
    );
  }

  if (badge) {
    return (
      <Badge
        color={active ? "tertiary" : "default"}
        variant="soft"
        className="px-1.5 py-0 text-[10px]"
      >
        {badge}
      </Badge>
    );
  }

  return null;
}
