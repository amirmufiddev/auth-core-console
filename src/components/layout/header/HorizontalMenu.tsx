import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useConsoleNav } from "@/hooks/use-console-nav";
import { cn, isLocationMatch } from "@/lib/utils";
import { FeatureBadge } from "../sidebar/common/FeatureBadge";

export function HorizontalMenu() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { items } = useConsoleNav();

  const navItems = items.filter((item) => !item.isHeader);
  if (navItems.length === 0) return null;

  return (
    <nav className="flex flex-wrap items-center gap-1 py-2">
      {navItems.map((item, idx) => {
        const Icon = item.icon;
        if (item.child?.length) {
          const childActive = item.child.some(
            (c) => c.href && isLocationMatch(c.href, pathname),
          );
          return (
            <DropdownMenu key={`hnav_${idx}`}>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    childActive
                      ? "bg-primary/10 text-primary"
                      : "text-foreground/80 hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.title}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-52">
                {item.child.map((sub, j) => {
                  if (!sub.href) return null;
                  const subActive = isLocationMatch(sub.href, pathname);
                  return (
                    <DropdownMenuItem key={`hsub_${j}`} asChild>
                      <Link
                        to={sub.href}
                        className={cn(
                          "flex w-full items-center justify-between gap-2",
                          subActive && "font-semibold text-primary",
                        )}
                      >
                        <span>{sub.title}</span>
                        <FeatureBadge
                          featureId={sub.featureId}
                          badge={sub.badge}
                          active={subActive}
                        />
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        }

        if (!item.href) return null;
        const active = isLocationMatch(item.href, pathname);
        return (
          <Link
            key={item.href}
            to={item.href}
            className={cn(
              "inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              active
                ? "bg-primary/10 font-semibold text-primary"
                : "text-foreground/80 hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{item.title}</span>
            <FeatureBadge
              featureId={item.featureId}
              badge={item.badge}
              active={active}
            />
          </Link>
        );
      })}
    </nav>
  );
}
