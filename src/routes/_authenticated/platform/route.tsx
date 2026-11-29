import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { ensureActorPermissions } from "@/api/actor-permissions";
import { resolveAuthenticatedHome } from "@/lib/console-home";
import {
  isPlatformActor,
  toConsoleActor,
} from "@/lib/console-shell";
import { useAuthStore } from "@/stores/useAuthStore";
import { PlatformShell } from "@/components/layout/PlatformShell";
import type { ActorRoleGrant } from "@/lib/console-shell";

type PlatformRouteContext = {
  roles: ActorRoleGrant[];
};

export const Route = createFileRoute("/_authenticated/platform")({
  beforeLoad: async ({ context, location }): Promise<PlatformRouteContext> => {
    if (location.pathname === "/platform/onboarding") {
      throw redirect({ to: "/tenants" });
    }

    const user = useAuthStore.getState().user;
    const actor = toConsoleActor(user);

    if (!user || !isPlatformActor(actor)) {
      throw redirect({ href: await resolveAuthenticatedHome() });
    }
    const roles = await ensureActorPermissions(context.queryClient);
    return { roles };
  },
  component: function PlatformRoute() {
    const { roles } = Route.useRouteContext();
    return (
      <PlatformShell roles={roles}>
        <Outlet />
      </PlatformShell>
    );
  },
});