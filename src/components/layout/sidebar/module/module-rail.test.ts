import { describe, expect, it } from "bun:test";
import { tenantNav } from "@/config/menus";
import {
  consumeModuleRailSync,
  resolveModuleRailSelection,
} from "./module-rail";

const tenantId = "ten_1";

function indexOfTitle(title: string) {
  return tenantNav(tenantId).findIndex((item) => item.title === title);
}

describe("module rail child menu", () => {
  it("memilih parent saat pathname cocok dengan child, bukan prefix Ringkasan", () => {
    const items = tenantNav(tenantId);
    const selection = resolveModuleRailSelection(
      items,
      `/tenants/${tenantId}/settings`,
    );

    expect(selection.index).toBe(indexOfTitle("Pengaturan"));
    expect(selection.openPanel).toBe(true);
    expect(items[selection.index!]?.child?.[selection.nestedIndex!]?.title).toBe(
      "Konfigurasi",
    );
  });

  it("tidak menutup panel parent yang baru dibuka saat katalog menu dibuat ulang untuk pathname yang sama", () => {
    const first = tenantNav(tenantId);
    const opened = consumeModuleRailSync(
      null,
      first,
      `/tenants/${tenantId}/users`,
    );
    const pengaturan = indexOfTitle("Pengaturan");

    const again = consumeModuleRailSync(
      opened.key,
      tenantNav(tenantId),
      `/tenants/${tenantId}/users`,
    );

    expect(first).not.toBe(tenantNav(tenantId));
    expect(again.apply).toBe(false);
    expect(pengaturan).toBeGreaterThanOrEqual(0);
    expect(first[pengaturan]?.child?.map((child) => child.title)).toEqual([
      "Konfigurasi",
      "Fitur IAM",
      "Aplikasi terhubung",
      "API key",
    ]);
  });
});
