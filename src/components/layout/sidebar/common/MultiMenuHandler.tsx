import { useRouterState } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { cn, isLocationMatch } from "@/lib/utils";
import type { SidebarMenuItem } from "../types";

export function MultiMenuHandler({
  subItem,
  subIndex,
  activeMultiMenu,
  toggleMultiMenu,
  className,
}: {
  subItem: SidebarMenuItem;
  subIndex: number;
  activeMultiMenu: number | null;
  toggleMultiMenu: (subIndex: number) => void;
  className?: string;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isChildActive = Boolean(
    subItem.child?.some((item) => item.href && isLocationMatch(item.href, pathname)),
  );
  const isOpen = activeMultiMenu === subIndex;

  return (
    <button
      type="button"
      onClick={() => toggleMultiMenu(subIndex)}
      className={cn(
        "flex w-full items-center justify-between rounded text-sm transition-all duration-150 hover:text-primary",
        isOpen || isChildActive
          ? "font-medium text-primary"
          : "text-muted-foreground",
        className,
      )}
    >
      <span className="truncate">{subItem.title}</span>
      <span
        className={cn(
          "flex h-5 w-5 items-center justify-center rounded-full transition-transform duration-200",
          isOpen && "rotate-90",
        )}
      >
        <ChevronRight className="h-4 w-4" />
      </span>
    </button>
  );
}
