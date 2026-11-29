import { useEffect, useMemo, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { AppLogo } from "@/components/layout/AppLogo";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn, isLocationMatch } from "@/lib/utils";
import { useLayoutStore } from "@/stores/useLayoutStore";
import type { SidebarMenuItem } from "../types";
import { ModuleMenuItem } from "./MenuItem";
import { MenuOverlayPortal } from "./MenuOverlayPortal";
import { ModuleNestedMenus } from "./NestedMenus";
import { SingleIconMenu } from "./SingleIconMenu";

export function ModuleSidebar({
  items,
  logoHref,
}: {
  items: SidebarMenuItem[];
  logoHref: string;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const subMenu = useLayoutStore((s) => s.subMenu);
  const setSubmenu = useLayoutStore((s) => s.setSubmenu);
  const collapsed = useLayoutStore((s) => s.collapsed);
  const setCollapsed = useLayoutStore((s) => s.setCollapsed);
  const isDesktop = useMediaQuery("(min-width: 1280px)");

  const railItems = useMemo(
    () => items.filter((item) => !item.isHeader),
    [items],
  );

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [nestedIndex, setNestedIndex] = useState<number | null>(null);
  const [menuOverlay, setMenuOverlay] = useState(false);

  useEffect(() => {
    let foundIndex: number | null = null;
    let foundNested: number | null = null;

    railItems.forEach((item, i) => {
      if (item.href && isLocationMatch(item.href, pathname)) {
        foundIndex = i;
      }
      item.child?.forEach((child, j) => {
        if (child.href && isLocationMatch(child.href, pathname)) {
          foundIndex = i;
          foundNested = j;
        }
        child.child?.forEach((grandChild) => {
          if (grandChild.href && isLocationMatch(grandChild.href, pathname)) {
            foundIndex = i;
            foundNested = j;
          }
        });
      });
    });

    setActiveIndex(foundIndex);
    setNestedIndex(foundNested);

    const activeItem = foundIndex !== null ? railItems[foundIndex] : undefined;
    if (activeItem?.child?.length) {
      setSubmenu(false);
      setCollapsed(false);
    } else {
      setSubmenu(true);
      setCollapsed(true);
    }
  }, [pathname, railItems, setCollapsed, setSubmenu]);

  const handleSelectRail = (index: number) => {
    setActiveIndex(index);
    const selected = railItems[index];
    if (selected?.child?.length) {
      setSubmenu(false);
      setCollapsed(false);
      if (!isDesktop) {
        setMenuOverlay(true);
      }
    } else {
      setSubmenu(true);
      setCollapsed(true);
      setMenuOverlay(false);
    }
  };

  const activeRailItem = activeIndex !== null ? railItems[activeIndex] : undefined;
  const currentSubMenu = activeRailItem?.child ?? [];
  const showPanel = !subMenu && currentSubMenu.length > 0 && !collapsed;

  return (
    <>
      <aside className="pointer-events-none fixed top-0 left-0 z-40 flex h-screen">
        {/* Primary 72px icon rail */}
        <div className="pointer-events-auto relative z-10 flex h-full w-[72px] flex-col items-center border-r border-border bg-card">
          <div className="flex h-16 items-center justify-center border-b border-border w-full">
            <Link to={logoHref} aria-label="Home">
              <AppLogo showText={false} size="sm" />
            </Link>
          </div>
          <ScrollArea className="w-full flex-1 py-4">
            <ul className="space-y-2.5 px-2">
              {railItems.map((item, idx) => (
                <SingleIconMenu
                  key={`rail_${idx}`}
                  index={idx}
                  activeIndex={activeIndex}
                  item={item}
                  onSelect={handleSelectRail}
                />
              ))}
            </ul>
          </ScrollArea>
        </div>

        {/* Secondary 228px submenu panel */}
        <div
          className={cn(
            "pointer-events-auto relative h-full w-[228px] border-r border-border bg-card transition-all duration-200",
            !showPanel && "-translate-x-full opacity-0 pointer-events-none w-0 overflow-hidden border-r-0",
          )}
        >
          <div className="flex h-16 items-center justify-between border-b border-border px-4">
            <span className="truncate text-sm font-semibold text-foreground">
              {activeRailItem?.title ?? "Menu"}
            </span>
            {!isDesktop && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => {
                  setSubmenu(true);
                  setCollapsed(true);
                  setMenuOverlay(false);
                }}
                aria-label="Close submenu"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            )}
          </div>
          <ScrollArea className="h-[calc(100%-64px)] px-3 py-3">
            <ul className="space-y-1">
              {currentSubMenu.map((subItem, j) => (
                <li key={`mod_item_${j}`}>
                  <ModuleMenuItem
                    item={subItem}
                    index={j}
                    nestedIndex={nestedIndex}
                    toggleNested={(idx) =>
                      setNestedIndex((prev) => (prev === idx ? null : idx))
                    }
                    onNavigate={() => setMenuOverlay(false)}
                  />
                  {subItem.child?.length ? (
                    <ModuleNestedMenus
                      item={subItem}
                      index={j}
                      nestedIndex={nestedIndex}
                      onNavigate={() => setMenuOverlay(false)}
                    />
                  ) : null}
                </li>
              ))}
            </ul>
          </ScrollArea>
        </div>
      </aside>

      <MenuOverlayPortal
        isOpen={menuOverlay && showPanel}
        onClose={() => {
          setMenuOverlay(false);
          setSubmenu(true);
          setCollapsed(true);
        }}
      />
    </>
  );
}
