import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { type NavbarType, useThemeStore } from "@/stores/useThemeStore";

const OPTIONS: NavbarType[] = ["sticky", "static", "floating", "hidden"];

export function HeaderStyle() {
  const navbarType = useThemeStore((s) => s.navbarType);
  const setNavbarType = useThemeStore((s) => s.setNavbarType);

  return (
    <div>
      <div className="mb-2 inline-block rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
        Navbar Type
      </div>
      <RadioGroup
        value={navbarType}
        onValueChange={(value) => setNavbarType(value as NavbarType)}
        className="flex flex-wrap items-center gap-4"
      >
        {OPTIONS.map((opt) => (
          <div key={opt} className="flex items-center space-x-2">
            <RadioGroupItem value={opt} id={`cust-nav-${opt}`} />
            <Label
              htmlFor={`cust-nav-${opt}`}
              className="cursor-pointer text-xs capitalize text-muted-foreground"
            >
              {opt}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
}
