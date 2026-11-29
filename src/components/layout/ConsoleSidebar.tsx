import { Sidebar } from "@/components/layout/sidebar";
import { useConsoleNav } from "@/hooks/use-console-nav";

export function ConsoleSidebar() {
  const { items, logoHref } = useConsoleNav();

  if (items.length === 0) {
    return null;
  }

  return <Sidebar items={items} logoHref={logoHref} />;
}
