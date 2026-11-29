import { Link, useRouterState } from "@tanstack/react-router";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn, isLocationMatch } from "@/lib/utils";
import type { SidebarMenuItem } from "../types";

export function SingleIconMenu({
  index,
  activeIndex,
  item,
  onSelect,
}: {
  index: number;
  activeIndex: number | null;
  item: SidebarMenuItem;
  onSelect: (index: number) => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const Icon = item.icon;
  const isActive =
    activeIndex === index ||
    Boolean(item.href && isLocationMatch(item.href, pathname));

  const buttonClasses = cn(
    "mx-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-md transition-colors",
    isActive
      ? "bg-primary/15 text-primary"
      : "text-muted-foreground hover:bg-muted hover:text-foreground",
  );

  return (
    <li className="flex justify-center">
      <TooltipProvider delayDuration={100}>
        <Tooltip>
          <TooltipTrigger asChild>
            {item.href && !item.child?.length ? (
              <Link
                to={item.href}
                onClick={() => onSelect(index)}
                className={buttonClasses}
                aria-label={item.title}
              >
                <Icon className="h-5 w-5" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => onSelect(index)}
                className={buttonClasses}
                aria-label={item.title}
              >
                <Icon className="h-5 w-5" />
              </button>
            )}
          </TooltipTrigger>
          <TooltipContent side="right">
            <span>{item.title}</span>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </li>
  );
}
