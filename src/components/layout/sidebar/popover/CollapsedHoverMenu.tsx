import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { cn, isLocationMatch } from "@/lib/utils";
import { FeatureBadge } from "../common/FeatureBadge";
import type { SidebarMenuItem } from "../types";

export function CollapsedHoverMenu({
  item,
}: {
  item: SidebarMenuItem;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const Icon = item.icon;
  const hasActiveChild = Boolean(
    item.child?.some((c) => c.href && isLocationMatch(c.href, pathname)),
  );

  return (
    <div
      className="relative my-1.5 flex justify-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className={cn(
          "inline-flex h-10 w-10 items-center justify-center rounded-md transition-colors",
          hasActiveChild
            ? "bg-primary/15 text-primary"
            : "text-muted-foreground hover:bg-primary/10 hover:text-primary",
        )}
        aria-label={item.title}
      >
        <Icon className="h-5 w-5" />
      </button>

      {open && item.child?.length ? (
        <div className="absolute top-0 left-full z-50 ml-2 w-52 rounded-lg border border-border bg-popover p-2 shadow-lg">
          <div className="mb-1.5 px-2 text-xs font-semibold text-foreground">
            {item.title}
          </div>
          <ul className="space-y-1">
            {item.child.map((subItem, idx) => {
              if (!subItem.href) return null;
              const active = isLocationMatch(subItem.href, pathname);
              return (
                <li key={`hover_sub_${idx}`}>
                  <Link
                    to={subItem.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs transition-colors",
                      active
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <span className="truncate">{subItem.title}</span>
                    <FeatureBadge
                      featureId={subItem.featureId}
                      badge={subItem.badge}
                      active={active}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
