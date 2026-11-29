import { useRouterState } from "@tanstack/react-router";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { cn, isLocationMatch } from "@/lib/utils";
import type { SidebarMenuItem } from "../types";
import { MultiMenuHandler } from "./MultiMenuHandler";
import { MultiNestedMenu } from "./MultiNestedMenu";
import { SubMenuItem } from "./SubMenuItem";

export function NestedSubMenu({
  activeSubmenu,
  item,
  index,
  activeMultiMenu,
  toggleMultiMenu,
  onNavigate,
}: {
  activeSubmenu: number | null;
  item: SidebarMenuItem;
  index: number;
  activeMultiMenu: number | null;
  toggleMultiMenu: (subIndex: number) => void;
  onNavigate?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <Collapsible open={activeSubmenu === index}>
      <CollapsibleContent>
        <ul className="relative space-y-3.5 before:absolute before:top-0 before:left-4 before:h-[calc(100%-5px)] before:w-[3px] before:rounded before:bg-primary/10">
          {item.child?.map((subItem, j) => {
            const isActive =
              subItem.href ? isLocationMatch(subItem.href, pathname) : false;
            return (
              <li
                key={`sub_menu_${j}`}
                className={cn(
                  "relative block pl-9 first:pt-3 last:pb-3 before:absolute before:top-0 before:left-4 before:w-[3px] first:before:top-3",
                  isActive &&
                    "before:h-full before:bg-primary first:before:h-[calc(100%-12px)]",
                )}
              >
                {subItem.child?.length ? (
                  <div>
                    <MultiMenuHandler
                      subItem={subItem}
                      subIndex={j}
                      activeMultiMenu={activeMultiMenu}
                      toggleMultiMenu={toggleMultiMenu}
                    />
                    <MultiNestedMenu
                      subItem={subItem}
                      subIndex={j}
                      activeMultiMenu={activeMultiMenu}
                      onNavigate={onNavigate}
                    />
                  </div>
                ) : (
                  <SubMenuItem subItem={subItem} onNavigate={onNavigate} />
                )}
              </li>
            );
          })}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
