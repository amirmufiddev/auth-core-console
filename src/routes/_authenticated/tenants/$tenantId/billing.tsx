import { createFileRoute } from "@tanstack/react-router";
import { PortalTenantBillingTab } from "@/features/portal/PortalTenantBillingTab";
import { Route as TenantRoute } from "./route";

function TenantBillingRouteComponent() {
  const { mode, tenant } = TenantRoute.useRouteContext();
  if (!tenant || (mode !== "owner" && mode !== "support")) return null;
  return <PortalTenantBillingTab tenantId={tenant.id} tenant={tenant} mode={mode} />;
}

export const Route = createFileRoute(
  "/_authenticated/tenants/$tenantId/billing",
)({
  component: TenantBillingRouteComponent,
});