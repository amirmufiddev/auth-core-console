import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AuthView } from "@/components/better-auth";
import { TenantVerifyEmailPage } from "@/features/tenant-auth/TenantAuthPages";
import {
  resolveTenantFromHostname,
  sanitizeRelativeRedirect,
} from "@/lib/tenant-context";

const verifyEmailSearchSchema = z.object({
  redirect: z.string().optional(),
  email: z.string().optional(),
  checked: z.union([z.string(), z.number(), z.boolean()]).optional(),
});

function isAutoCheck(value: string | number | boolean | undefined): boolean {
  return value === "1" || value === 1 || value === true || value === "true";
}

function VerifyEmailRoute() {
  const search = Route.useSearch();
  const safeRedirect = search.redirect
    ? sanitizeRelativeRedirect(search.redirect)
    : undefined;
  const tenant = resolveTenantFromHostname();

  if (tenant.mode === "subdomain" && tenant.tenantSlug) {
    return (
      <TenantVerifyEmailPage
        tenantSlug={tenant.tenantSlug}
        mode="subdomain"
        redirectTo={safeRedirect}
        email={search.email}
        autoCheck={isAutoCheck(search.checked)}
        embedded
      />
    );
  }

  return (
    <AuthView
      view="VERIFY_EMAIL"
      email={search.email}
      redirectTo={safeRedirect}
      autoCheck={isAutoCheck(search.checked)}
    />
  );
}

export const Route = createFileRoute("/_auth/verify-email")({
  validateSearch: verifyEmailSearchSchema,
  component: VerifyEmailRoute,
});
