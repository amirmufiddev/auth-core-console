import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { MenuItemProps } from "@/config/menus";
import { useConsoleNav } from "@/hooks/use-console-nav";

function flattenNavItems(items: MenuItemProps[]): MenuItemProps[] {
  const result: MenuItemProps[] = [];
  for (const item of items) {
    if (item.href) result.push(item);
    if (item.child?.length) {
      result.push(...flattenNavItems(item.child));
    }
  }
  return result;
}

export function NavSearch() {
  const navigate = useNavigate();
  const { items } = useConsoleNav();
  const [searchQuery, setSearchQuery] = useState("");

  const flatItems = useMemo(() => flattenNavItems(items), [items]);
  const filteredNavItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return flatItems.filter((item) => item.title.toLowerCase().includes(q));
  }, [flatItems, searchQuery]);

  return (
    <div className="relative hidden max-w-xs flex-1 md:block">
      {filteredNavItems.length > 0 && (
        <div className="absolute top-11 right-0 left-0 z-50 rounded-xl border border-border bg-popover p-1.5 shadow-lg">
          {filteredNavItems.slice(0, 6).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.href}
                type="button"
                onClick={() => {
                  if (item.href) {
                    void navigate({ to: item.href });
                    setSearchQuery("");
                  }
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-foreground transition-colors hover:bg-muted"
              >
                <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="font-medium">{item.title}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
