import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/platform/onboarding")({
  beforeLoad: () => {
    throw redirect({ to: "/tenants" });
  },
});
