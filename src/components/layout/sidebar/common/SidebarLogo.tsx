import { Link } from "@tanstack/react-router";
import { AppLogo } from "@/components/layout/AppLogo";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useLayoutStore } from "@/stores/useLayoutStore";

export function SidebarLogo({
  hovered,
  logoHref = "/platform",
}: {
  hovered?: boolean;
  logoHref?: string;
}) {
  const sidebarType = useLayoutStore((s) => s.sidebarType);
  const collapsed = useLayoutStore((s) => s.collapsed);
  const setCollapsed = useLayoutStore((s) => s.setCollapsed);
  const isDesktop = useMediaQuery("(min-width: 1280px)");

  const showText = !collapsed || Boolean(hovered);

  return (
    <div className="px-4 py-4">
      <div className="flex items-center">
        <Link to={logoHref} className="flex flex-1 items-center gap-x-3">
          <AppLogo
            showText={showText}
            subtitle="Centralized IAM System"
            size="md"
          />
        </Link>
        {sidebarType === "classic" && isDesktop && showText && (
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-4 w-4 flex-none items-center justify-center rounded-full border-[1.5px] border-foreground/70 transition-all duration-150"
          >
            {!collapsed && (
              <span className="h-2 w-2 rounded-full bg-foreground/80" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}
