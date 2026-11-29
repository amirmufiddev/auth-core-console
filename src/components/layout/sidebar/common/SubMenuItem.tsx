import { Link, useRouterState } from "@tanstack/react-router";
import { cn, isLocationMatch } from "@/lib/utils";
import type { SidebarMenuItem } from "../types";
import { FeatureBadge } from "./FeatureBadge";

export function SubMenuItem({
  subItem,
  onNavigate,
}: {
  subItem: SidebarMenuItem;
  onNavigate?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (!subItem.href) return null;
  const active = isLocationMatch(subItem.href, pathname);

  return (
    <Link
      to={subItem.href}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-2 rounded text-sm font-normal transition-all duration-150 hover:text-primary",
        active ? "font-medium text-primary" : "text-muted-foreground",
      )}
    >
      <span className="flex-1 truncate">{subItem.title}</span>
      <FeatureBadge
        featureId={subItem.featureId}
        badge={subItem.badge}
        active={active}
      />
    </Link>
  );
}
