import { describe, expect, it } from "bun:test";
import {
  linkedSocialProviderIds,
  resolveUnlinkAccountId,
} from "./linked-account";

describe("linkedSocialProviderIds", () => {
  it("treats a listed social provider as linked and ignores credential", () => {
    expect(
      linkedSocialProviderIds([
        { providerId: "credential" },
        { providerId: "google" },
      ]),
    ).toEqual(new Set(["google"]));
  });
});

describe("resolveUnlinkAccountId", () => {
  it("returns the Better Auth row id, not the provider subject", () => {
    expect(
      resolveUnlinkAccountId(
        [
          {
            id: "acc_internal",
            accountId: "103742687499403849201",
            providerId: "google",
          },
        ],
        "google",
      ),
    ).toBe("acc_internal");
  });

  it("returns null when that provider is not linked", () => {
    expect(
      resolveUnlinkAccountId(
        [
          {
            id: "acc_credential",
            accountId: "user_1",
            providerId: "credential",
          },
        ],
        "google",
      ),
    ).toBeNull();
  });
});
