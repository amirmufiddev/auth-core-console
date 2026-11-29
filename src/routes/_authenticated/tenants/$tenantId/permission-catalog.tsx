import { createFileRoute } from "@tanstack/react-router";
import { OrganizationRbacPage } from "@/features/organization-rbac/OrganizationRbacPage";
import { Route as TenantRoute } from "./route";

function TenantPermissionCatalogRouteComponent() {
  const { tenant, mode } = TenantRoute.useRouteContext();
  if (!tenant) return null;
  return (
    <OrganizationRbacPage
      tenantId={tenant.id}
      readOnly={mode !== "owner"}
      section="catalog"
    />
  );
}

export const Route = createFileRoute(
  "/_authenticated/tenants/$tenantId/permission-catalog",
)({
  component: TenantPermissionCatalogRouteComponent,
});
