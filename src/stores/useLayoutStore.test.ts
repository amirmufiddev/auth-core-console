import { beforeEach, describe, expect, it } from "bun:test";
import { useLayoutStore } from "./useLayoutStore";
import { useThemeStore } from "./useThemeStore";

describe("useLayoutStore", () => {
  beforeEach(() => {
    useLayoutStore.setState({
      layout: "vertical",
      sidebarType: "classic",
      collapsed: false,
      subMenu: false,
      mobileMenu: false,
    });
    useThemeStore.setState({ navbarType: "floating" });
  });

  it("switches sidebarType to popover when layout becomes semibox", () => {
    useLayoutStore.getState().setLayout("semibox");
    expect(useLayoutStore.getState().layout).toBe("semibox");
    expect(useLayoutStore.getState().sidebarType).toBe("popover");
  });

  it("switches sidebarType to classic and navbarType to sticky when layout becomes horizontal", () => {
    useLayoutStore.getState().setSidebarType("module");
    useLayoutStore.getState().setLayout("horizontal");
    expect(useLayoutStore.getState().layout).toBe("horizontal");
    expect(useLayoutStore.getState().sidebarType).toBe("classic");
    expect(useThemeStore.getState().navbarType).toBe("sticky");
  });

  it("toggles collapsed state", () => {
    useLayoutStore.getState().toggleCollapsed();
    expect(useLayoutStore.getState().collapsed).toBe(true);
    useLayoutStore.getState().toggleCollapsed();
    expect(useLayoutStore.getState().collapsed).toBe(false);
  });
});
