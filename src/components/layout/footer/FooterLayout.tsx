import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function FooterLayout({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <footer
      className={cn(
        "relative border-t border-border bg-card px-6 py-4 text-xs text-muted-foreground transition-all duration-150",
        className,
      )}
    >
      {children}
    </footer>
  );
}
