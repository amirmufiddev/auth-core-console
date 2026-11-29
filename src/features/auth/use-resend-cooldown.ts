import { useEffect, useState } from "react";

export function useResendCooldown() {
  const [remaining, setRemaining] = useState(0);
  const active = remaining > 0;

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      setRemaining((current) => (current <= 1 ? 0 : current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active]);

  return {
    remaining,
    start(seconds: number) {
      if (!Number.isFinite(seconds) || seconds <= 0) return;
      setRemaining(Math.ceil(seconds));
    },
  };
}
