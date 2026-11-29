import { Link } from "@tanstack/react-router";
import { Radio, Settings } from "lucide-react";
import { isExternalBackendConfigured } from "@/api/client";
import { SignedIn, UserButton } from "@/components/better-auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useConsoleNav } from "@/hooks/use-console-nav";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { useLayoutStore } from "@/stores/useLayoutStore";
import { useThemeStore } from "@/stores/useThemeStore";
import { ClassicHeader } from "./ClassicHeader";
import { FullScreen } from "./FullScreen";
import { HorizontalHeader } from "./HorizontalHeader";
import { HorizontalMenu } from "./HorizontalMenu";
import { MobileMenuHandler } from "./MobileMenuHandler";
import { ThemeButton } from "./ThemeButton";
import { VerticalHeader } from "./VerticalHeader";

function NavTools({
  isDesktop,
  sidebarType,
  hasSidebar,
}: {
  isDesktop: boolean;
  sidebarType: string;
  hasSidebar: boolean;
}) {
  const { isPlatform } = useConsoleNav();
  const isExternalApi = isExternalBackendConfigured();
  const settingsHref = isPlatform ? "/platform/account" : "/account";

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <Badge
        color={isExternalApi ? "success" : "info"}
        variant="soft"
        className="hidden items-center gap-1.5 xl:inline-flex"
      >
        <Radio className="h-3 w-3" />
        {isExternalApi ? "Live Ten Auth API" : "Local Hybrid Mode"}
      </Badge>

      {isDesktop && <FullScreen />}
      <ThemeButton />

      <Button
        type="button"
        variant="ghost"
        color="secondary"
        size="icon"
        className="h-9 w-9 rounded-full"
        asChild
        aria-label="Pengaturan Tema & Akun"
      >
        <Link to={settingsHref} search={{ tab: "preferences" }}>
          <Settings className="h-4.5 w-4.5" />
        </Link>
      </Button>

      <SignedIn>
        <div className="pl-1">
          <UserButton />
        </div>
      </SignedIn>

      {hasSidebar && !isDesktop && sidebarType !== "module" && (
        <MobileMenuHandler />
      )}
    </div>
  );
}

function getHeaderMargin(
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

export function Header({ hasSidebar = true }: { hasSidebar?: boolean }) {
  const collapsed = useLayoutStore((s) => s.collapsed);
  const sidebarType = useLayoutStore((s) => s.sidebarType);
  const layout = useLayoutStore((s) => s.layout);
  const navbarType = useThemeStore((s) => s.navbarType);
  const isDesktop = useMediaQuery("(min-width: 1280px)");

  if (navbarType === "hidden") {
    return null;
  }

  if (layout === "horizontal") {
    return (
      <ClassicHeader className={cn(navbarType === "sticky" && "sticky top-0")}>
        <div className="w-full border-b border-border bg-card/90 px-4 py-3 backdrop-blur-lg md:px-6">
          <div className="flex items-center justify-between gap-4">
            <HorizontalHeader />
            <NavTools
              isDesktop={isDesktop}
              sidebarType={sidebarType}
              hasSidebar={hasSidebar}
            />
          </div>
        </div>
        {isDesktop && (
          <div className="w-full border-b border-border bg-card/90 px-6 shadow-sm backdrop-blur-lg">
            <HorizontalMenu />
          </div>
        )}
      </ClassicHeader>
    );
  }

  const marginClass = getHeaderMargin(
    hasSidebar,
    collapsed,
    sidebarType,
    layout,
  );

  if (layout === "semibox") {
    return (
      <ClassicHeader
        className={cn(
          "rounded-md transition-all duration-150",
          marginClass,
          navbarType === "sticky" && "sticky top-6",
        )}
      >
        <div className="mx-4 xl:mx-20">
          <div className="my-6 w-full rounded-md border border-border bg-card/90 px-4 py-3 shadow-md backdrop-blur-lg md:px-6">
            <div className="flex items-center justify-between gap-4">
              <VerticalHeader hasSidebar={hasSidebar} />
              <NavTools
                isDesktop={isDesktop}
                sidebarType={sidebarType}
                hasSidebar={hasSidebar}
              />
            </div>
          </div>
        </div>
      </ClassicHeader>
    );
  }

  if (navbarType === "floating") {
    return (
      <ClassicHeader
        className={cn("sticky top-3 px-4 pt-3 md:px-6", marginClass)}
      >
        <div className="w-full rounded-md border border-border bg-card/90 px-4 py-3 shadow-md backdrop-blur-lg md:px-6">
          <div className="flex items-center justify-between gap-4">
            <VerticalHeader hasSidebar={hasSidebar} />
            <NavTools
              isDesktop={isDesktop}
              sidebarType={sidebarType}
              hasSidebar={hasSidebar}
            />
          </div>
        </div>
      </ClassicHeader>
    );
  }

  return (
    <ClassicHeader
      className={cn(
        "transition-all duration-150",
        marginClass,
        navbarType === "sticky" && "sticky top-0",
      )}
    >
      <div className="w-full border-b border-border bg-card/90 px-4 py-3 backdrop-blur-lg md:px-6">
        <div className="flex items-center justify-between gap-4">
          <VerticalHeader hasSidebar={hasSidebar} />
          <NavTools
            isDesktop={isDesktop}
            sidebarType={sidebarType}
            hasSidebar={hasSidebar}
          />
        </div>
      </div>
    </ClassicHeader>
  );
}
