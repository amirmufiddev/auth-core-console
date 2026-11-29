import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SidebarMenuItem } from "../types";
import { CollapsedHoverMenu } from "./CollapsedHoverMenu";

export function PopoverSubMenuHandler({
  item,
  toggleSubmenu,
  index,
  activeSubmenu,
  collapsed,
}: {
  item: SidebarMenuItem;
  toggleSubmenu: (index: number) => void;
  index: number;
  activeSubmenu: number | null;
  collapsed: boolean;
}) {
  if (collapsed) {
    return <CollapsedHoverMenu item={item} />;
  }

  const Icon = item.icon;
  const isOpen = activeSubmenu === index;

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
