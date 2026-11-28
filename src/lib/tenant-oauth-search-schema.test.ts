import { describe, expect, it } from "vitest";
import { tenantOAuthSearchSchema } from "./tenant-oauth-search-schema";

describe("tenantOAuthSearchSchema", () => {
  it("should accept repeated ba_param as array from OAuth signed redirect", () => {
    const parsed = tenantOAuthSearchSchema.parse({
      client_id: "test_dfcdbb8e",
      sig: "eTPA3rYBA7WycMBol33kUTsoDRZ4/b5MpDVq6vNS+EA=",
      ba_param: ["client_id", "redirect_uri", "state"],
      resource: ["http://localhost:2001/api/auth/oauth2/userinfo"],
    });
    expect(parsed.client_id).toBe("test_dfcdbb8e");
    expect(Array.isArray(parsed.ba_param)).toBe(true);
  });
});