import { isExternalBackendConfigured } from "@/api/client";
import { resolveTenantFromHostname } from "@/lib/tenant-context";
import { type AuthSessionUser, useAuthStore } from "@/stores/useAuthStore";

export function shouldHydrateConsoleSession(): boolean {
  if (typeof window === "undefined") return false;
  if (!isExternalBackendConfigured()) return false;
  if (resolveTenantFromHostname().mode === "subdomain") return false;
  if (window.location.pathname.startsWith("/t/")) return false;
  return true;
}

/** Sinkronkan cookie Better Auth → Zustand sebelum guard route console. */
export async function ensureConsoleSessionUser(): Promise<AuthSessionUser | null> {
  const existing = useAuthStore.getState().user;
  if (existing) return existing;
  if (!shouldHydrateConsoleSession()) return null;
  try {
    return await useAuthStore.getState().hydrateSession();
  } catch {
    return null;
  }
}