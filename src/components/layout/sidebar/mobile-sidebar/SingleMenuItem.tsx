import { Link, useRouterState } from "@tanstack/react-router";
import { cn, isLocationMatch } from "@/lib/utils";
import { FeatureBadge } from "../common/FeatureBadge";
import type { SidebarMenuItem } from "../types";

export function MobileSingleMenuItem({
  item,
  onNavigate,
}: {
  item: SidebarMenuItem;
  onNavigate: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (!item.href) return null;

  const Icon = item.icon;
  const active = isLocationMatch(item.href, pathname);

  return (
    <Link to={item.href} onClick={onNavigate}>
      <div
        className={cn(
          "flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium capitalize transition-colors",
          active
            ? "bg-primary text-primary-foreground"
            : "text-foreground/80 hover:bg-primary/10 hover:text-primary",
        )}
      >
        <Icon className="h-4.5 w-4.5 shrink-0" />
        <span className="flex-1 truncate">{item.title}</span>
        <FeatureBadge
          featureId={item.featureId}
          badge={item.badge}
          active={active}
        />
      </div>
    </Link>
  );
}
