import { Link, useRouterState } from "@tanstack/react-router";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { cn, isLocationMatch } from "@/lib/utils";
import { FeatureBadge } from "../common/FeatureBadge";
import type { SidebarMenuItem } from "../types";

export function MultiNested({
  childItem,
  onNavigate,
}: {
  childItem: SidebarMenuItem;
  onNavigate?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <Collapsible open>
      <CollapsibleContent>
        <ul className="space-y-2 pl-6 pt-2">
          {childItem.child?.map((sub, idx) => {
            if (!sub.href) return null;
            const active = isLocationMatch(sub.href, pathname);
            return (
              <li key={`mod_multi_${idx}`}>
                <Link
                  to={sub.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-2.5 text-xs transition-colors hover:text-primary",
                    active ? "font-medium text-primary" : "text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full border",
                      active
                        ? "border-primary bg-primary"
                        : "border-muted-foreground/60",
                    )}
                  />
                  <span className="flex-1 truncate">{sub.title}</span>
                  <FeatureBadge
                    featureId={sub.featureId}
                    badge={sub.badge}
                    active={active}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
