import { cn } from "@/lib/utils";
import type { SidebarMenuItem } from "../types";

export function MenuLabel({
  item,
  className,
}: {
  item: Pick<SidebarMenuItem, "title">;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mt-4 mb-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase",
        className,
      )}
    >
      {item.title}
    </div>
  );
}
