import { useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FullScreen() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().then(() => {
        setIsFullscreen(true);
      });
    } else {
      void document.exitFullscreen?.().then(() => {
        setIsFullscreen(false);
      });
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      color="secondary"
      size="icon"
      className="h-9 w-9 rounded-full"
      onClick={toggleFullscreen}
      aria-label={isFullscreen ? "Keluar layar penuh" : "Layar penuh"}
    >
      {isFullscreen ? (
        <Minimize2 className="h-4 w-4" />
      ) : (
        <Maximize2 className="h-4 w-4" />
      )}
    </Button>
  );
}
