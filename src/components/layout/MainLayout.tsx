import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { useRouterState } from "@tanstack/react-router";
import { ConsoleSidebar } from "@/components/layout/ConsoleSidebar";
import { ThemeCustomizer } from "@/components/layout/customizer/ThemeCustomizer";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ImpersonationBanner } from "@/components/layout/ImpersonationBanner";
import { useConsoleNav } from "@/hooks/use-console-nav";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { useLayoutStore } from "@/stores/useLayoutStore";

function getWrapperMargin(
  hasSidebar: boolean,
  layout: string,
  sidebarType: string,
  collapsed: boolean,
) {
  if (!hasSidebar || layout === "horizontal") return "";
  if (collapsed) return "xl:ml-[72px]";
  if (layout === "semibox") return "xl:ml-[272px]";
  if (sidebarType === "module") return "xl:ml-[300px]";
  return "xl:ml-[248px]";
}

export function MainLayout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const collapsed = useLayoutStore((s) => s.collapsed);
  const sidebarType = useLayoutStore((s) => s.sidebarType);
  const layout = useLayoutStore((s) => s.layout);
  const isMobile = !useMediaQuery("(min-width: 768px)");
  const { items } = useConsoleNav();

  const hasSidebar = items.length > 0;
  const isSemibox = layout === "semibox";
  const isHorizontal = layout === "horizontal";
  const isModule = !isSemibox && !isHorizontal && sidebarType === "module";

  const wrapperMargin = getWrapperMargin(
    hasSidebar,
    layout,
    sidebarType,
    collapsed,
  );

  return (
    <div className="flex min-h-screen flex-col bg-page-bg text-foreground">
      <Header hasSidebar={hasSidebar} />
      {hasSidebar && !isHorizontal && <ConsoleSidebar />}
      {hasSidebar && isHorizontal && <ConsoleSidebar />}

      <div
        className={cn(
          "flex-1 transition-all duration-150",
          wrapperMargin,
        )}
      >
        <div
          className={cn(
            "px-4 pt-4 pb-8 md:px-6 md:pt-6",
            isModule && "pb-24 md:pb-8",
          )}
        >
          <div className={cn(isSemibox && "xl:mx-14")}>
            <ImpersonationBanner />
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "tween", ease: "easeOut", duration: 0.25 }}
            >
              {children}
            </motion.div>
          </div>
        </div>
      </div>

      <Footer hasSidebar={hasSidebar} />
      {(!isModule || isMobile) && <ThemeCustomizer />}
    </div>
  );
}
