import { Link } from "@tanstack/react-router";
import { SignedIn } from "@/components/better-auth";
import { AppLogo } from "@/components/layout/AppLogo";
import { WorkspaceSwitcher } from "@/components/layout/WorkspaceSwitcher";
import { useConsoleNav } from "@/hooks/use-console-nav";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { useLayoutStore } from "@/stores/useLayoutStore";
import { NavSearch } from "./NavSearch";

function MenuBar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={collapsed ? "Perluas sidebar" : "Perkecil sidebar"}
      aria-expanded={!collapsed}
      className="group relative cursor-pointer opacity-75 transition-opacity hover:opacity-100"
    >
      <div
        className={cn(
          "flex h-[16px] w-[20px] origin-center flex-col justify-between overflow-hidden transition-all duration-300",
          collapsed && "-translate-x-1 rotate-180",
        )}
      >
        <div
          className={cn(
            "h-[2px] origin-left bg-card-foreground transition-all delay-150 duration-300",
            collapsed ? "w-[11px] rotate-[42deg]" : "w-7",
          )}
        />
        <div
          className={cn(
            "h-[2px] w-7 rounded bg-card-foreground transition-all duration-300",
            collapsed && "translate-x-10",
          )}
        />
        <div
          className={cn(
            "h-[2px] origin-left bg-card-foreground transition-all delay-150 duration-300",
            collapsed ? "w-[11px] -rotate-[43deg]" : "w-7",
          )}
        />
      </div>
    </button>
  );
}

export function VerticalHeader({
  hasSidebar = true,
}: {
  hasSidebar?: boolean;
}) {
  const collapsed = useLayoutStore((s) => s.collapsed);
  const toggleCollapsed = useLayoutStore((s) => s.toggleCollapsed);
  const sidebarType = useLayoutStore((s) => s.sidebarType);
  const subMenu = useLayoutStore((s) => s.subMenu);
  const layout = useLayoutStore((s) => s.layout);
  const { logoHref } = useConsoleNav();

  const isDesktop = useMediaQuery("(min-width: 1280px)");

  const showMobileLogo = !isDesktop;
  const showMenuBar =
    hasSidebar &&
    ((isDesktop && sidebarType !== "module" && sidebarType !== "classic") ||
      (sidebarType === "module" && !(subMenu && isDesktop)));

  return (
    <div className="flex flex-1 items-center gap-3 md:gap-4">
      {showMobileLogo && (
        <Link to={logoHref} className="text-primary">
          <AppLogo showText={layout === "semibox"} size="sm" />
        </Link>
      )}
      {showMenuBar && (
        <MenuBar collapsed={collapsed} onToggle={toggleCollapsed} />
      )}
      <SignedIn>
        <WorkspaceSwitcher />
      </SignedIn>
      <NavSearch />
    </div>
  );
}
