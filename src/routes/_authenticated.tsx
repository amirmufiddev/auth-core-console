import { useEffect } from "react";
import { Outlet, createFileRoute, redirect, useNavigate, useRouterState } from "@tanstack/react-router";
import { ensureConsoleSessionUser } from "@/lib/console-session";
import { isEmailVerificationRequired } from "@/lib/email-verification";
import { useAuthConfigStore } from "@/stores/useAuthConfigStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { ConsoleSidebar } from "@/components/layout/ConsoleSidebar";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ImpersonationBanner } from "@/components/layout/ImpersonationBanner";

function AuthenticatedLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const features = useAuthConfigStore((s) => s.features);

  useEffect(() => {
    if (!user || user.emailVerified !== false) return;
    if (!isEmailVerificationRequired(features)) return;
    void navigate({
      to: "/verify-email",
      search: {
        email: user.email,
        redirect: `${pathname}${searchStr}`,
      },
    });
  }, [features, navigate, pathname, searchStr, user]);

  if (pathname === "/platform/onboarding") {
    return <Outlet />;
  }

  return (
    <div className="flex min-h-screen bg-page-bg text-foreground">
      <ConsoleSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto">
            <ImpersonationBanner />
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ location }) => {
    const user =
      useAuthStore.getState().user ?? (await ensureConsoleSessionUser());
    if (!user) {
      throw redirect({
        to: "/login",
        search: { redirect: location.href },
      });
    }
    if (
      user.emailVerified === false &&
      isEmailVerificationRequired(useAuthConfigStore.getState().features)
    ) {
      throw redirect({
        to: "/verify-email",
        search: {
          email: user.email,
          redirect: `${location.pathname}${location.searchStr}`,
        },
      });
    }
  },
  component: AuthenticatedLayout,
});
