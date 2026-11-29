import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLayoutStore } from "@/stores/useLayoutStore";

export function MobileMenuHandler() {
  const mobileMenu = useLayoutStore((s) => s.mobileMenu);
  const setMobileMenu = useLayoutStore((s) => s.setMobileMenu);

  return (
    <Button
      type="button"
      variant="ghost"
      color="secondary"
      size="icon"
      className="h-9 w-9"
      onClick={() => setMobileMenu(!mobileMenu)}
      aria-label="Buka menu navigasi"
    >
      <Menu className="h-5 w-5" />
    </Button>
  );
}
