import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Moon, Sun } from "lucide-react";
import { useAuthStore } from "@/stores/useAuthStore";
import { useThemeStore } from "@/stores/useThemeStore";
import { AppLogo } from "@/components/layout/AppLogo";
import { PricingPlansMatrix } from "@/features/portal/billing/PricingPlansMatrix";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/pricing")({
  component: PublicPricingPage,
});

function PublicPricingPage() {
  const user = useAuthStore((s) => s.user);
  const resolvedTheme = useThemeStore((s) => s.resolvedTheme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-card/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link to={user ? "/tenants" : "/login"} className="inline-flex">
            <AppLogo
              showText
              subtitle="Centralized IAM Platform"
              size="sm"
            />
          </Link>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              color="secondary"
              aria-label="Ubah tema"
              onClick={toggleTheme}
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {user ? (
              <Button asChild size="sm" color="primary">
                <Link to="/tenants">
                  Buka Konsol
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Link>
              </Button>
            ) : (
              <Button asChild size="sm" color="primary">
                <Link to="/login">
                  Masuk
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PricingPlansMatrix mode="public" />
      </main>
    </div>
  );
}
