import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { type FooterType, useThemeStore } from "@/stores/useThemeStore";

const OPTIONS: FooterType[] = ["sticky", "static", "hidden"];

export function FooterStyle() {
  const footerType = useThemeStore((s) => s.footerType);
  const setFooterType = useThemeStore((s) => s.setFooterType);

  return (
    <div>
      <div className="mb-2 inline-block rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
        Footer Type
      </div>
      <RadioGroup
        value={footerType}
        onValueChange={(value) => setFooterType(value as FooterType)}
        className="flex flex-wrap items-center gap-4"
      >
        {OPTIONS.map((opt) => (
          <div key={opt} className="flex items-center space-x-2">
            <RadioGroupItem value={opt} id={`cust-footer-${opt}`} />
            <Label
              htmlFor={`cust-footer-${opt}`}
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
