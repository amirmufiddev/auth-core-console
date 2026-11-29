import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SidebarMenuItem } from "../types";

export function ClassicSubMenuHandler({
  item,
  toggleSubmenu,
  index,
  activeSubmenu,
  collapsed,
  hovered,
}: {
  item: SidebarMenuItem;
  toggleSubmenu: (index: number) => void;
  index: number;
  activeSubmenu: number | null;
  collapsed: boolean;
  hovered: boolean;
}) {
  const Icon = item.icon;
  const isOpen = activeSubmenu === index;
  const expanded = !collapsed || hovered;

  if (!expanded) {
    return (
      <div className="my-1.5 flex justify-center">
        <span
          className={cn(
            "inline-flex h-10 w-10 items-center justify-center rounded-md transition-colors",
            isOpen
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-primary/10 hover:text-primary",
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggleSubmenu(index)}
      className={cn(
        "group flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium capitalize transition-colors",
        isOpen
          ? "bg-primary text-primary-foreground"
          : "text-foreground/80 hover:bg-primary/10 hover:text-primary",
      )}
    >
      <div className="flex items-center gap-3">
        <Icon className="h-4.5 w-4.5 shrink-0" />
        <span className="truncate">{item.title}</span>
      </div>
      <ChevronRight
        className={cn(
          "h-4 w-4 shrink-0 transition-transform duration-200",
          isOpen && "rotate-90",
        )}
      />
    </button>
  );
}
