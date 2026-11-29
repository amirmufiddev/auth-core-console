import { useMediaQuery } from "@/hooks/use-media-query";
import { useLayoutStore } from "@/stores/useLayoutStore";
import { ClassicSidebar } from "./classic";
import { MobileSidebar } from "./mobile-sidebar";
import { ModuleSidebar } from "./module";
import { PopoverSidebar } from "./popover";
import type { SidebarMenuItem } from "./types";

export function Sidebar({
  items,
  logoHref,
}: {
  items: SidebarMenuItem[];
  logoHref: string;
}) {
  const sidebarType = useLayoutStore((s) => s.sidebarType);
  const layout = useLayoutStore((s) => s.layout);
  const isDesktop = useMediaQuery("(min-width: 1280px)");

  if (layout === "horizontal") {
    return !isDesktop ? (
      <MobileSidebar items={items} logoHref={logoHref} />
    ) : null;
  }

  if (!isDesktop && (sidebarType === "popover" || sidebarType === "classic")) {
    return <MobileSidebar items={items} logoHref={logoHref} />;
  }

  switch (sidebarType) {
    case "module":
      return <ModuleSidebar items={items} logoHref={logoHref} />;
    case "popover":
      return <PopoverSidebar items={items} logoHref={logoHref} />;
    case "classic":
    default:
      return <ClassicSidebar items={items} logoHref={logoHref} />;
  }
}
