import { RotateCcw, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useLayoutStore } from "@/stores/useLayoutStore";
import { useThemeStore } from "@/stores/useThemeStore";
import { FooterStyle } from "./FooterStyle";
import { HeaderStyle } from "./HeaderStyle";
import { Radius } from "./Radius";
import { SelectLayout } from "./SelectLayout";
import { SidebarChange } from "./SidebarChange";
import { ThemeChange } from "./ThemeChange";

export function ThemeCustomizer() {
  const resetPreferences = useThemeStore((s) => s.resetPreferences);
  const setLayout = useLayoutStore((s) => s.setLayout);
  const setSidebarType = useLayoutStore((s) => s.setSidebarType);
  const setCollapsed = useLayoutStore((s) => s.setCollapsed);

  const handleReset = () => {
    resetPreferences();
    setLayout("vertical");
    setSidebarType("classic");
    setCollapsed(false);
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          size="icon"
          className="fixed right-5 bottom-16 z-40 h-11 w-11 rounded-full shadow-lg"
          aria-label="Theme Customizer"
        >
          <Settings className="h-5 w-5 animate-[spin_6s_linear_infinite]" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="flex w-full max-w-[380px] flex-col p-0"
      >
        <SheetHeader className="border-b border-border px-6 py-4">
          <SheetTitle className="text-base font-semibold">
            Theme Customizer
          </SheetTitle>
          <SheetDescription className="text-xs">
            Sesuaikan tema, layout, sidebar, dan gaya header/footer secara real-time.
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="min-h-0 flex-1 px-6 py-5">
          <div className="space-y-6">
            <ThemeChange />
            <SelectLayout />
            <SidebarChange />
            <HeaderStyle />
            <FooterStyle />
            <Radius />
          </div>
        </ScrollArea>

        <SheetFooter className="border-t border-border px-6 py-4">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleReset}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset ke Default
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
