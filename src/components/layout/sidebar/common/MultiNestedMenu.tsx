import { Link, useRouterState } from "@tanstack/react-router";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { cn, isLocationMatch } from "@/lib/utils";
import type { SidebarMenuItem } from "../types";
import { FeatureBadge } from "./FeatureBadge";

export function MultiNestedMenu({
  subItem,
  subIndex,
  activeMultiMenu,
  onNavigate,
}: {
  subItem: SidebarMenuItem;
  subIndex: number;
  activeMultiMenu: number | null;
  onNavigate?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <Collapsible open={activeMultiMenu === subIndex}>
      <CollapsibleContent>
        <ul className="space-y-3 pl-3 pt-3">
          {subItem.child?.map((item, k) => {
            if (!item.href) return null;
            const active = isLocationMatch(item.href, pathname);
            return (
              <li key={`multi_${k}`}>
                <Link
                  to={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-3 text-sm transition-colors hover:text-primary",
                    active ? "font-medium text-primary" : "text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "inline-block h-2 w-2 shrink-0 rounded-full border",
                      active
                        ? "border-primary bg-primary ring-4 ring-primary/20"
                        : "border-muted-foreground/60",
                    )}
                  />
                  <span className="flex-1 truncate">{item.title}</span>
                  <FeatureBadge
                    featureId={item.featureId}
                    badge={item.badge}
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
