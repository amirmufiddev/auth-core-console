import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function ClassicHeader({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <header className={cn("z-30", className)}>{children}</header>;
}
