import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { type SidebarType, useLayoutStore } from "@/stores/useLayoutStore";

const SIDEBAR_OPTIONS: Array<{
  key: SidebarType;
  label: string;
  description: string;
}> = [
  { key: "classic", label: "Classic", description: "Hover expand" },
  { key: "popover", label: "Popover", description: "Mini + hover" },
  { key: "module", label: "Module", description: "Dual rail" },
];

export function SidebarChange() {
  const layout = useLayoutStore((s) => s.layout);
  const sidebarType = useLayoutStore((s) => s.sidebarType);
  const setSidebarType = useLayoutStore((s) => s.setSidebarType);

  if (layout === "horizontal") return null;

  return (
    <div>
      <div className="mb-2 inline-block rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
        Sidebar Style
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {SIDEBAR_OPTIONS.map((opt) => {
          const active = sidebarType === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => setSidebarType(opt.key)}
              className={cn(
                "relative flex flex-col items-start rounded-md border p-2.5 text-left transition-all",
                active
                  ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                  : "border-border hover:border-primary/40",
              )}
            >
              {active && (
                <Check className="absolute top-2 right-2 h-3.5 w-3.5 text-primary" />
              )}
              <span className="text-xs font-semibold text-foreground">
                {opt.label}
              </span>
              <span className="mt-0.5 text-[10px] text-muted-foreground">
                {opt.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
