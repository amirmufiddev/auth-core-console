import type { FeatureConfigMap } from "@/config/better-auth.config";

export function isTruthySetting(value: unknown): boolean {
  return value === true || value === "true" || value === 1 || value === "1";
}

export function isEmailVerificationRequired(
  features:
    | Pick<FeatureConfigMap, "emailAndPassword" | "emailVerification">
    | null
    | undefined,
): boolean {
  if (!features?.emailVerification?.enabled) return false;
  return isTruthySetting(
    features.emailAndPassword?.settings?.requireEmailVerification,
  );
}

export function isUnverifiedEmailMessage(message: string): boolean {
  return /email not verified/i.test(message);
}

export function resolveResendCooldownSeconds(
  features:
    | Pick<FeatureConfigMap, "emailVerification">
    | null
    | undefined,
  fallback = 60,
): number {
  const raw = features?.emailVerification?.settings?.resendCooldownSeconds;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return Math.min(86_400, Math.floor(parsed));
}

export function readResendCooldownRemaining(message: string): number | null {
  const match = message.match(/tunggu\s+(\d+)\s+detik/i);
  if (!match) return null;
  const seconds = Number(match[1]);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
}

export function buildVerifyEmailHref(input: {
  pathname: string;
  email?: string;
  redirectTo?: string;
}): string {
  const params = new URLSearchParams();
  const email = input.email?.trim();
  const redirectTo = input.redirectTo?.trim();
  if (email) params.set("email", email);
  if (redirectTo) params.set("redirect", redirectTo);
  const query = params.toString();
  return query ? `${input.pathname}?${query}` : input.pathname;
}
