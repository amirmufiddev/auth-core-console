import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { useLayoutStore } from "@/stores/useLayoutStore";
import { useThemeStore } from "@/stores/useThemeStore";
import { FooterLayout } from "./FooterLayout";

function FooterContent() {
  return (
    <div className="flex flex-col items-center justify-between gap-2 md:flex-row">
      <p className="text-xs text-muted-foreground">
        COPYRIGHT &copy; {new Date().getFullYear()} {siteConfig.name}. All rights
        reserved.
      </p>
      <p className="text-xs text-muted-foreground">
        Ten Auth Service Console · v{siteConfig.version}
      </p>
    </div>
  );
}

function getFooterMargin(
  hasSidebar: boolean,
  collapsed: boolean,
  sidebarType: string,
  layout: string,
) {
  if (!hasSidebar || layout === "horizontal") return "";
  if (layout === "semibox") {
    return collapsed ? "xl:ml-[72px]" : "xl:ml-[272px]";
  }
  if (sidebarType === "module") {
    return collapsed ? "xl:ml-[72px]" : "xl:ml-[300px]";
  }
  return collapsed ? "xl:ml-[72px]" : "xl:ml-[248px]";
}

export function Footer({ hasSidebar = true }: { hasSidebar?: boolean }) {
  const collapsed = useLayoutStore((s) => s.collapsed);
  const sidebarType = useLayoutStore((s) => s.sidebarType);
  const layout = useLayoutStore((s) => s.layout);
  const footerType = useThemeStore((s) => s.footerType);

  if (footerType === "hidden") {
    return null;
  }

  const marginClass = getFooterMargin(
    hasSidebar,
    collapsed,
    sidebarType,
    layout,
  );
  const stickyClass = footerType === "sticky" ? "sticky bottom-0 z-20" : "";

  if (layout === "semibox") {
    return (
      <div className="mx-6 xl:mx-20">
        <FooterLayout
          className={cn("rounded-md border", marginClass, stickyClass)}
        >
          <FooterContent />
        </FooterLayout>
      </div>
    );
  }

  return (
    <FooterLayout className={cn(marginClass, stickyClass)}>
      <FooterContent />
    </FooterLayout>
  );
}
