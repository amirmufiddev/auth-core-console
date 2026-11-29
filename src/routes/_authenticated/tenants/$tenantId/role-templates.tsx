import { createFileRoute } from "@tanstack/react-router";
import { OrganizationRbacPage } from "@/features/organization-rbac/OrganizationRbacPage";
import { Route as TenantRoute } from "./route";

function TenantRoleTemplatesRouteComponent() {
  const { tenant, mode } = TenantRoute.useRouteContext();
  if (!tenant) return null;
  return (
    <OrganizationRbacPage
      tenantId={tenant.id}
      readOnly={mode !== "owner"}
      section="templates"
    />
  );
}

export const Route = createFileRoute(
  "/_authenticated/tenants/$tenantId/role-templates",
)({
  component: TenantRoleTemplatesRouteComponent,
});
