import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { cn, isLocationMatch } from "@/lib/utils";
import type { SidebarMenuItem } from "../types";

export function LinkOrButton({
  children,
  item,
  toggleNested,
  index,
  nestedIndex,
  onNavigate,
}: {
  children: ReactNode;
  item: SidebarMenuItem;
  toggleNested: (subIndex: number) => void;
  index: number;
  nestedIndex: number | null;
  onNavigate?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (item.child?.length) {
    const isOpen = nestedIndex === index;
    return (
      <button
        type="button"
        onClick={() => toggleNested(index)}
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-sm capitalize transition-colors",
          isOpen
            ? "bg-primary/10 font-medium text-primary"
            : "text-foreground/80 hover:bg-muted",
        )}
      >
        {children}
      </button>
    );
  }

  if (!item.href) return null;
  const active = isLocationMatch(item.href, pathname);

  return (
    <Link
      to={item.href}
      onClick={onNavigate}
      className={cn(
        "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm capitalize transition-colors",
        active
          ? "bg-primary font-medium text-primary-foreground"
          : "text-foreground/80 hover:bg-muted",
      )}
    >
      {children}
    </Link>
  );
}
