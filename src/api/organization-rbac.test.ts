import { describe, expect, it } from "bun:test";
import { canDeleteOrganizationPermission } from "./organization-rbac";

describe("canDeleteOrganizationPermission", () => {
  it("hides delete for a system permission", () => {
    expect(canDeleteOrganizationPermission({ system: true })).toBe(false);
  });

  it("allows delete for a custom permission and a missing flag", () => {
    expect(canDeleteOrganizationPermission({ system: false })).toBe(true);
    expect(canDeleteOrganizationPermission({})).toBe(true);
  });
});