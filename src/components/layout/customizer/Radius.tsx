import { cn } from "@/lib/utils";
import { type RadiusOption, useThemeStore } from "@/stores/useThemeStore";

const RADIUS_VALUES: RadiusOption[] = [0, 0.3, 0.5, 0.75, 1];

export function Radius() {
  const radius = useThemeStore((s) => s.radius);
  const setRadius = useThemeStore((s) => s.setRadius);

  return (
    <div>
      <div className="mb-2 inline-block rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
        Rounded
      </div>
      <div className="grid grid-cols-5 gap-2">
        {RADIUS_VALUES.map((val) => {
          const active = radius === val;
          return (
            <button
              key={val}
              type="button"
              onClick={() => setRadius(val)}
              className={cn(
                "rounded-md border py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {val}
            </button>
          );
        })}
      </div>
    </div>
  );
}
