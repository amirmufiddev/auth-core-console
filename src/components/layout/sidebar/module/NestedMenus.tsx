import { Link, useRouterState } from "@tanstack/react-router";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { cn, isLocationMatch } from "@/lib/utils";
import { FeatureBadge } from "../common/FeatureBadge";
import type { SidebarMenuItem } from "../types";
import { MultiNested } from "./MultiNested";

export function ModuleNestedMenus({
  nestedIndex,
  index,
  item,
  onNavigate,
}: {
  nestedIndex: number | null;
  index: number;
  item: SidebarMenuItem;
  onNavigate?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <Collapsible open={nestedIndex === index}>
      <CollapsibleContent>
        <ul className="space-y-2.5 pl-6 pt-2">
          {item.child?.map((subItem, j) => (
            <li key={`mod_sub_${j}`}>
              {subItem.child?.length ? (
                <MultiNested childItem={subItem} onNavigate={onNavigate} />
              ) : subItem.href ? (
                <Link
                  to={subItem.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-2 text-xs transition-colors hover:text-primary",
                    isLocationMatch(subItem.href, pathname)
                      ? "font-medium text-primary"
                      : "text-muted-foreground",
                  )}
                >
                  <span className="flex-1 truncate">{subItem.title}</span>
                  <FeatureBadge
                    featureId={subItem.featureId}
                    badge={subItem.badge}
                  />
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
