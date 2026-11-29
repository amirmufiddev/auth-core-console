import { create } from "zustand";
import { useThemeStore } from "@/stores/useThemeStore";

export type LayoutMode = "vertical" | "horizontal" | "semibox";
export type SidebarType = "module" | "classic" | "popover";

interface LayoutStoreState {
  layout: LayoutMode;
  sidebarType: SidebarType;
  collapsed: boolean;
  subMenu: boolean;
  mobileMenu: boolean;
  setLayout: (layout: LayoutMode) => void;
  setSidebarType: (type: SidebarType) => void;
  setCollapsed: (collapsed: boolean) => void;
  toggleCollapsed: () => void;
  setSubmenu: (subMenu: boolean) => void;
  setMobileMenu: (open: boolean) => void;
}

const LAYOUT_KEY = "tenauth-layout-mode";
const LEGACY_NAV_STYLE_KEY = "tenauth-nav-style";
const SIDEBAR_TYPE_KEY = "tenauth-sidebar-type";

function readInitialLayout(): LayoutMode {
  if (typeof window === "undefined") return "vertical";
  const saved = window.localStorage.getItem(LAYOUT_KEY);
  if (saved === "vertical" || saved === "horizontal" || saved === "semibox") {
    return saved;
  }
  const legacy = window.localStorage.getItem(LEGACY_NAV_STYLE_KEY);
  if (legacy === "horizontal") return "horizontal";
  return "vertical";
}

function readInitialSidebarType(initialLayout: LayoutMode): SidebarType {
  if (initialLayout === "semibox") return "popover";
  if (typeof window === "undefined") return "classic";
  const saved = window.localStorage.getItem(SIDEBAR_TYPE_KEY);
  if (saved === "module" || saved === "classic" || saved === "popover") {
    return saved;
  }
  return "classic";
}

const initialLayout = readInitialLayout();

export const useLayoutStore = create<LayoutStoreState>((set, get) => ({
  layout: initialLayout,
  sidebarType: readInitialSidebarType(initialLayout),
  collapsed: false,
  subMenu: false,
  mobileMenu: false,
  setLayout: (layout) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LAYOUT_KEY, layout);
    }
    if (layout === "semibox") {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(SIDEBAR_TYPE_KEY, "popover");
      }
      set({ layout, sidebarType: "popover", collapsed: false });
      return;
    }
    if (layout === "horizontal") {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(SIDEBAR_TYPE_KEY, "classic");
      }
      useThemeStore.getState().setNavbarType("sticky");
      set({ layout, sidebarType: "classic" });
      return;
    }
    set({ layout });
  },
  setSidebarType: (type) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(SIDEBAR_TYPE_KEY, type);
    }
    set({ sidebarType: type });
  },
  setCollapsed: (collapsed) => set({ collapsed }),
  toggleCollapsed: () => set({ collapsed: !get().collapsed }),
  setSubmenu: (subMenu) => set({ subMenu }),
  setMobileMenu: (open) => set({ mobileMenu: open }),
}));
