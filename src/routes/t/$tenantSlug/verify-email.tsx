import { createFileRoute } from "@tanstack/react-router";
import { TenantVerifyEmailPage } from "@/features/tenant-auth/TenantAuthPages";
import { sanitizeRelativeRedirect } from "@/lib/tenant-context";
import { tenantOAuthSearchSchema } from "@/lib/tenant-oauth-search-schema";

function TenantVerifyEmailRoute() {
  const { tenantSlug } = Route.useParams();
  const search = Route.useSearch();
  const safeRedirect = search.redirect
    ? sanitizeRelativeRedirect(String(search.redirect))
    : undefined;
  const email = typeof search.email === "string" ? search.email : undefined;
  const checked = search.checked === "1" || search.checked === 1;

  return (
    <TenantVerifyEmailPage
      tenantSlug={tenantSlug}
      mode="path"
      redirectTo={safeRedirect}
      email={email}
      autoCheck={checked}
    />
  );
}

export const Route = createFileRoute("/t/$tenantSlug/verify-email")({
  validateSearch: tenantOAuthSearchSchema,
  component: TenantVerifyEmailRoute,
});