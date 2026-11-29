import { describe, expect, it } from "bun:test";
import { defaultStringifySearch } from "@tanstack/router-core";
import { stringifyRouterSearch } from "./router-search";
import { oauthAuthorizeSearchFromRaw } from "./tenant-context";

const signedQuery =
  "client_id=pos-demo&redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Fcb&response_type=code&scope=openid&state=_MBrhgRAwQpcBj5K3WMulA&exp=1893456000&ba_iat=1893455400000&ba_param=ba_iat&ba_param=ba_param&ba_param=client_id&ba_param=exp&ba_param=redirect_uri&ba_param=response_type&ba_param=scope&ba_param=state&sig=EdrNicmJHYCUJ82Gg%2FVWqYcpaeGqM0Cn4aAl5Z3n91o%3D";

function signedSubset(search: string): URLSearchParams {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const names = new Set(params.getAll("ba_param"));
  const out = new URLSearchParams();
  for (const [key, value] of params) {
    if (key === "sig" || key === "ba_param" || names.has(key)) {
      out.append(key, value);
    }
  }
  return out;
}

describe("oauth authorize search", () => {
  it("keeps every repeated ba_param when moving between login and register", () => {
    const search = oauthAuthorizeSearchFromRaw(`?${signedQuery}`, {
      redirect: "/t/pos-demo/login",
    });

    expect(search.ba_param).toEqual([
      "ba_iat",
      "ba_param",
      "client_id",
      "exp",
      "redirect_uri",
      "response_type",
      "scope",
      "state",
    ]);
    expect(search.exp).toBe("1893456000");
    expect(search.client_id).toBe("pos-demo");
    expect(search.redirect).toBe("/t/pos-demo/login");
  });

  it("serializes ba_param as repeated keys so the signed oauth_query still verifies", () => {
    const search = oauthAuthorizeSearchFromRaw(`?${signedQuery}`);
    const nextUrl = stringifyRouterSearch(search);
    const forwarded = signedSubset(nextUrl);

    expect(forwarded.getAll("ba_param")).toEqual([
      "ba_iat",
      "ba_param",
      "client_id",
      "exp",
      "redirect_uri",
      "response_type",
      "scope",
      "state",
    ]);
    expect(forwarded.get("exp")).toBe("1893456000");
    expect(forwarded.get("state")).toBe("_MBrhgRAwQpcBj5K3WMulA");
    expect(forwarded.get("sig")).toBe("EdrNicmJHYCUJ82Gg/VWqYcpaeGqM0Cn4aAl5Z3n91o=");
    expect(forwarded.get("ba_param")).not.toBe("state");
  });
});

describe("stringifyRouterSearch", () => {
  it("matches TanStack stringify for flat console search params", () => {
    const search = {
      page: 0,
      pageSize: 10,
      search: "",
      role: "all",
      status: "active",
      sortBy: "createdAt",
      sortDir: "desc",
      view: "list",
    };
    expect(stringifyRouterSearch(search)).toBe(defaultStringifySearch(search));
  });
});
