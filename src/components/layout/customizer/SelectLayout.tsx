import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { type LayoutMode, useLayoutStore } from "@/stores/useLayoutStore";

const LAYOUT_OPTIONS: Array<{
  key: LayoutMode;
  label: string;
  description: string;
}> = [
  { key: "vertical", label: "Vertical", description: "Sidebar penuh" },
  { key: "horizontal", label: "Horizontal", description: "Menu di header" },
  { key: "semibox", label: "Semi-box", description: "Floating card" },
];

export function SelectLayout() {
  const layout = useLayoutStore((s) => s.layout);
  const setLayout = useLayoutStore((s) => s.setLayout);

  return (
    <div>
      <div className="mb-2 inline-block rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
        Layout
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {LAYOUT_OPTIONS.map((opt) => {
          const active = layout === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => setLayout(opt.key)}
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
