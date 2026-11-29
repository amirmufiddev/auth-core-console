import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { isLocationMatch } from "@/lib/utils";
import type { SidebarMenuItem } from "../types";

export function useSubmenuState(items: SidebarMenuItem[]) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [activeSubmenu, setActiveSubmenu] = useState<number | null>(null);
  const [activeMultiMenu, setActiveMultiMenu] = useState<number | null>(null);

  const toggleSubmenu = (index: number) => {
    setActiveSubmenu((prev) => (prev === index ? null : index));
  };

  const toggleMultiMenu = (subIndex: number) => {
    setActiveMultiMenu((prev) => (prev === subIndex ? null : subIndex));
  };

  useEffect(() => {
    let subMenuIndex: number | null = null;
    let multiMenuIndex: number | null = null;

    items.forEach((item, i) => {
      item.child?.forEach((childItem, j) => {
        if (childItem.href && isLocationMatch(childItem.href, pathname)) {
          subMenuIndex = i;
        }
        childItem.child?.forEach((multiItem) => {
          if (multiItem.href && isLocationMatch(multiItem.href, pathname)) {
            subMenuIndex = i;
            multiMenuIndex = j;
          }
        });
      });
    });

    setActiveSubmenu(subMenuIndex);
    setActiveMultiMenu(multiMenuIndex);
  }, [items, pathname]);

  return {
    activeSubmenu,
    activeMultiMenu,
    toggleSubmenu,
    toggleMultiMenu,
  };
}
