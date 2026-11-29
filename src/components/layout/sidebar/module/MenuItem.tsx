import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { FeatureBadge } from "../common/FeatureBadge";
import type { SidebarMenuItem } from "../types";
import { LinkOrButton } from "./LinkOrButton";

export function ModuleMenuItem({
  item,
  toggleNested,
  index,
  nestedIndex,
  onNavigate,
}: {
  item: SidebarMenuItem;
  toggleNested: (subIndex: number) => void;
  index: number;
  nestedIndex: number | null;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;

  return (
    <LinkOrButton
      item={item}
      toggleNested={toggleNested}
      index={index}
      nestedIndex={nestedIndex}
      onNavigate={onNavigate}
    >
      <div className="flex flex-1 items-center gap-2.5 truncate">
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate">{item.title}</span>
      </div>
      <FeatureBadge featureId={item.featureId} badge={item.badge} />
      {item.child?.length ? (
        <ChevronRight
          className={cn(
            "h-4 w-4 shrink-0 transition-transform duration-200",
            nestedIndex === index && "rotate-90",
          )}
        />
      ) : null}
    </LinkOrButton>
  );
}
