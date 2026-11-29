import { listMyTenants } from "@/api/tenant-service";
import {
  buildVerifyEmailHref,
  isEmailVerificationRequired,
} from "@/lib/email-verification";
import {
  isPlatformActor,
  resolveConsoleHome,
  toConsoleActor,
} from "@/lib/console-shell";
import {
  PLATFORM_ONBOARDING_PATH,
  needsOwnerOnboarding,
  shouldRedirectToOwnerOnboarding,
} from "@/lib/owner-onboarding";
import { sanitizeRelativeRedirect } from "@/lib/tenant-context";
import { useAuthConfigStore } from "@/stores/useAuthConfigStore";
import { useAuthStore } from "@/stores/useAuthStore";

export async function resolveAuthenticatedHome(): Promise<string> {
  const user = useAuthStore.getState().user;
  if (!user) {
    return "/login";
  }
  const actor = toConsoleActor(user);
  if (isPlatformActor(actor)) return "/platform";
  const page = await listMyTenants({ page: 0, pageSize: 2 });
  return resolveConsoleHome({
    actor,
    ownedTenantIds: page.items.map((tenant) => tenant.id),
  });
}

export async function resolvePostAuthRedirect(
  redirectTo?: string,
): Promise<string> {
  const user = useAuthStore.getState().user;
  if (
    user &&
    user.emailVerified === false &&
    isEmailVerificationRequired(useAuthConfigStore.getState().features)
  ) {
    return buildVerifyEmailHref({
      pathname: "/verify-email",
      email: user.email,
      redirectTo: redirectTo?.trim()
        ? sanitizeRelativeRedirect(redirectTo)
        : undefined,
    });
  }
  if (redirectTo?.trim()) {
    return sanitizeRelativeRedirect(redirectTo);
  }
  if (!user) {
    return "/login";
  }
  const actor = toConsoleActor(user);
  if (needsOwnerOnboarding(actor)) {
    const page = await listMyTenants({ page: 0, pageSize: 1 });
    if (shouldRedirectToOwnerOnboarding(actor, page.total)) {
      return PLATFORM_ONBOARDING_PATH;
    }
  }
  return resolveAuthenticatedHome();
}