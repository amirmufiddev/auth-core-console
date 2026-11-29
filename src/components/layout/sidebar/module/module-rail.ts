import { isLocationMatch } from "@/lib/utils";
import type { SidebarMenuItem } from "../types";

export interface ModuleRailSelection {
  index: number | null;
  nestedIndex: number | null;
  openPanel: boolean;
}

function catalogKey(items: SidebarMenuItem[]): string {
  return items
    .map((item) => {
      const children = (item.child ?? [])
        .map((child) => {
          const nested = (child.child ?? [])
            .map((grandChild) => grandChild.href ?? "")
            .join(",");
          return `${child.href ?? ""}[${nested}]`;
        })
        .join(",");
      return `${item.href ?? ""}(${children})`;
    })
    .join("|");
}

export function moduleRailSyncKey(
  items: SidebarMenuItem[],
  pathname: string,
): string {
  return `${pathname}::${catalogKey(items)}`;
}

export function resolveModuleRailSelection(
  items: SidebarMenuItem[],
  pathname: string,
): ModuleRailSelection {
  let foundIndex: number | null = null;
  let foundNested: number | null = null;
  let bestLength = -1;

  const consider = (index: number, nestedIndex: number | null, href: string) => {
    if (!isLocationMatch(href, pathname) || href.length <= bestLength) return;
    bestLength = href.length;
    foundIndex = index;
    foundNested = nestedIndex;
  };

  items.forEach((item, index) => {
    if (item.href) consider(index, null, item.href);
    item.child?.forEach((child, nestedIndex) => {
      if (child.href) consider(index, nestedIndex, child.href);
      child.child?.forEach((grandChild) => {
        if (grandChild.href) consider(index, nestedIndex, grandChild.href);
      });
    });
  });

  const activeItem = foundIndex !== null ? items[foundIndex] : undefined;
  return {
    index: foundIndex,
    nestedIndex: foundNested,
    openPanel: Boolean(activeItem?.child?.length),
  };
}

export function consumeModuleRailSync(
  previousKey: string | null,
  items: SidebarMenuItem[],
  pathname: string,
): { key: string; apply: boolean; selection: ModuleRailSelection } {
  const key = moduleRailSyncKey(items, pathname);
  return {
    key,
    apply: previousKey !== key,
    selection: resolveModuleRailSelection(items, pathname),
  };
}
