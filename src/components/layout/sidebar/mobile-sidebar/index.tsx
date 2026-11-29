import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useLayoutStore } from "@/stores/useLayoutStore";
import { MenuLabel } from "../common/MenuLabel";
import { NestedSubMenu } from "../common/NestedSubMenu";
import { SidebarLogo } from "../common/SidebarLogo";
import { useSubmenuState } from "../common/use-submenu-state";
import type { SidebarMenuItem } from "../types";
import { MobileSingleMenuItem } from "./SingleMenuItem";
import { MobileSubMenuHandler } from "./SubMenuHandler";

export function MobileSidebar({
  items,
  logoHref,
}: {
  items: SidebarMenuItem[];
  logoHref: string;
}) {
  const mobileMenu = useLayoutStore((s) => s.mobileMenu);
  const setMobileMenu = useLayoutStore((s) => s.setMobileMenu);
  const { activeSubmenu, activeMultiMenu, toggleSubmenu, toggleMultiMenu } =
    useSubmenuState(items);

  const closeMobile = () => setMobileMenu(false);

  return (
    <Sheet open={mobileMenu} onOpenChange={setMobileMenu}>
      <SheetContent side="left" className="w-[260px] p-0">
        <SidebarLogo logoHref={logoHref} />
        <Separator />
        <ScrollArea className="h-[calc(100vh-74px)] px-3 py-3">
          <ul className="space-y-1">
            {items.map((item, i) => (
              <li key={`mobile_menu_${i}`}>
                {!item.child?.length && !item.isHeader && item.href && (
                  <MobileSingleMenuItem item={item} onNavigate={closeMobile} />
                )}

                {item.isHeader && !item.child?.length && (
                  <MenuLabel item={item} className="px-3" />
                )}

                {item.child?.length ? (
                  <>
                    <MobileSubMenuHandler
                      item={item}
                      toggleSubmenu={toggleSubmenu}
                      index={i}
                      activeSubmenu={activeSubmenu}
                    />
                    <NestedSubMenu
                      activeSubmenu={activeSubmenu}
                      item={item}
                      index={i}
                      activeMultiMenu={activeMultiMenu}
                      toggleMultiMenu={toggleMultiMenu}
                      onNavigate={closeMobile}
                    />
                  </>
                ) : null}
              </li>
            ))}
          </ul>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
