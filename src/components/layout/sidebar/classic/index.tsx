import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useLayoutStore } from "@/stores/useLayoutStore";
import { MenuLabel } from "../common/MenuLabel";
import { NestedSubMenu } from "../common/NestedSubMenu";
import { SidebarLogo } from "../common/SidebarLogo";
import { useSubmenuState } from "../common/use-submenu-state";
import type { SidebarMenuItem } from "../types";
import { ClassicSingleMenuItem } from "./SingleMenuItem";
import { ClassicSubMenuHandler } from "./SubMenuHandler";

export function ClassicSidebar({
  items,
  logoHref,
}: {
  items: SidebarMenuItem[];
  logoHref: string;
}) {
  const collapsed = useLayoutStore((s) => s.collapsed);
  const [hovered, setHovered] = useState(false);
  const { activeSubmenu, activeMultiMenu, toggleSubmenu, toggleMultiMenu } =
    useSubmenuState(items);

  return (
    <aside
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "fixed top-0 left-0 z-40 h-full border-r border-border bg-card transition-all duration-200 hover:!w-[248px]",
        collapsed ? "w-[72px] shadow-md" : "w-[248px]",
        hovered && "shadow-md",
      )}
    >
      <SidebarLogo hovered={hovered} logoHref={logoHref} />
      <Separator />

      <ScrollArea
        className={cn(
          "h-[calc(100%-74px)] py-3",
          (!collapsed || hovered) && "px-3",
        )}
      >
        <ul
          className={cn(
            "space-y-1",
            collapsed && !hovered && "space-y-2 text-center",
          )}
        >
          {items.map((item, i) => (
            <li key={`classic_menu_${i}`}>
              {!item.child?.length && !item.isHeader && item.href && (
                <ClassicSingleMenuItem
                  item={item}
                  collapsed={collapsed}
                  hovered={hovered}
                />
              )}

              {item.isHeader && !item.child?.length && (!collapsed || hovered) && (
                <MenuLabel item={item} className="px-3" />
              )}

              {item.child?.length ? (
                <>
                  <ClassicSubMenuHandler
                    item={item}
                    toggleSubmenu={toggleSubmenu}
                    index={i}
                    activeSubmenu={activeSubmenu}
                    collapsed={collapsed}
                    hovered={hovered}
                  />
                  {(!collapsed || hovered) && (
                    <NestedSubMenu
                      activeSubmenu={activeSubmenu}
                      item={item}
                      index={i}
                      activeMultiMenu={activeMultiMenu}
                      toggleMultiMenu={toggleMultiMenu}
                    />
                  )}
                </>
              ) : null}
            </li>
          ))}
        </ul>
      </ScrollArea>
    </aside>
  );
}
