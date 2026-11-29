import { Link, useRouterState } from "@tanstack/react-router";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn, isLocationMatch } from "@/lib/utils";
import { FeatureBadge } from "../common/FeatureBadge";
import type { SidebarMenuItem } from "../types";

export function PopoverSingleMenuItem({
  item,
  collapsed,
}: {
  item: SidebarMenuItem;
  collapsed: boolean;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (!item.href) return null;

  const Icon = item.icon;
  const active = isLocationMatch(item.href, pathname);

  if (collapsed) {
    return (
      <Link to={item.href} className="my-1.5 flex justify-center">
        <TooltipProvider delayDuration={100}>
          <Tooltip>
            <TooltipTrigger asChild>
              <span
                className={cn(
                  "inline-flex h-10 w-10 items-center justify-center rounded-md transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-primary/10 hover:text-primary",
                )}
              >
                <Icon className="h-5 w-5" />
              </span>
            </TooltipTrigger>
            <TooltipContent side="right" className="flex items-center gap-2">
              <span>{item.title}</span>
              <FeatureBadge featureId={item.featureId} badge={item.badge} />
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </Link>
    );
  }

  return (
    <Link to={item.href}>
      <div
        className={cn(
          "flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium capitalize transition-colors",
          active
            ? "bg-primary text-primary-foreground shadow-xs"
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
