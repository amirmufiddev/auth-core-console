import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useLayoutStore } from "@/stores/useLayoutStore";
import { MenuLabel } from "../common/MenuLabel";
import { NestedSubMenu } from "../common/NestedSubMenu";
import { SidebarLogo } from "../common/SidebarLogo";
import { useSubmenuState } from "../common/use-submenu-state";
import type { SidebarMenuItem } from "../types";
import { PopoverSingleMenuItem } from "./SingleMenuItem";
import { PopoverSubMenuHandler } from "./SubMenuHandler";

export function PopoverSidebar({
  items,
  logoHref,
}: {
  items: SidebarMenuItem[];
  logoHref: string;
}) {
  const collapsed = useLayoutStore((s) => s.collapsed);
  const layout = useLayoutStore((s) => s.layout);
  const { activeSubmenu, activeMultiMenu, toggleSubmenu, toggleMultiMenu } =
    useSubmenuState(items);

  const isSemibox = layout === "semibox";

  return (
    <aside
      className={cn(
        "fixed top-0 left-0 z-40 border-r border-border bg-card transition-all duration-200",
        collapsed ? "w-[72px]" : "w-[248px]",
        isSemibox ? "m-6 bottom-0 rounded-md border shadow-sm" : "h-full",
      )}
    >
      <SidebarLogo logoHref={logoHref} />
      <Separator />

      <ScrollArea
        className={cn(
          "h-[calc(100%-74px)] py-3",
          !collapsed && "px-3",
        )}
      >
        <ul className={cn("space-y-1", collapsed && "space-y-2 text-center")}>
          {items.map((item, i) => (
            <li key={`popover_menu_${i}`}>
              {!item.child?.length && !item.isHeader && item.href && (
                <PopoverSingleMenuItem item={item} collapsed={collapsed} />
              )}

              {item.isHeader && !item.child?.length && !collapsed && (
                <MenuLabel item={item} className="px-3" />
              )}

              {item.child?.length ? (
                <>
                  <PopoverSubMenuHandler
                    item={item}
                    toggleSubmenu={toggleSubmenu}
                    index={i}
                    activeSubmenu={activeSubmenu}
                    collapsed={collapsed}
                  />
                  {!collapsed && (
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
