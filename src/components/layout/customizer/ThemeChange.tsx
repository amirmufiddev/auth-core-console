import { Check, Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  COLOR_THEMES,
  type ThemeMode,
  useThemeStore,
} from "@/stores/useThemeStore";

const MODES: Array<{ key: ThemeMode; label: string; icon: typeof Sun }> = [
  { key: "light", label: "Light", icon: Sun },
  { key: "dark", label: "Dark", icon: Moon },
  { key: "system", label: "System", icon: Monitor },
];

export function ThemeChange() {
  const theme = useThemeStore((s) => s.theme);
  const resolvedTheme = useThemeStore((s) => s.resolvedTheme);
  const colorTheme = useThemeStore((s) => s.colorTheme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const setColorTheme = useThemeStore((s) => s.setColorTheme);

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 inline-block rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
          Color Scheme
        </div>
        <div className="grid grid-cols-3 gap-2">
          {MODES.map((m) => {
            const Icon = m.icon;
            const active = theme === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setTheme(m.key)}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium transition-all",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 inline-block rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
          Color Theme
        </div>
        <div className="grid grid-cols-3 gap-2">
          {COLOR_THEMES.map((item) => {
            const active = colorTheme === item.id;
            const swatches =
              resolvedTheme === "dark" ? item.swatches.dark : item.swatches.light;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setColorTheme(item.id)}
                className={cn(
                  "relative flex flex-col gap-1.5 rounded-md border p-2 text-left transition-all",
                  active
                    ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                    : "border-border hover:border-primary/40",
                )}
              >
                <div className="flex items-center gap-1">
                  {swatches.slice(0, 3).map((hex, i) => (
                    <span
                      key={i}
                      className="h-3 w-3 rounded-full border border-border/50"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  {active && (
                    <Check className="ml-auto h-3 w-3 text-primary" />
                  )}
                </div>
                <span className="truncate text-[11px] font-medium text-foreground">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
