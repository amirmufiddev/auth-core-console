import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { resolvePostAuthRedirect } from "@/lib/console-home";
import {
  readResendCooldownRemaining,
  resolveResendCooldownSeconds,
} from "@/lib/email-verification";
import { useAuthConfigStore } from "@/stores/useAuthConfigStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthUI } from "@/components/better-auth/auth-ui-provider";
import {
  VerifyEmailPanel,
  type VerifyEmailFeedback,
} from "@/features/auth/VerifyEmailPanel";
import { useResendCooldown } from "@/features/auth/use-resend-cooldown";

export function VerifyEmailForm({
  email,
  redirectTo,
  autoCheck = false,
}: {
  email?: string;
  redirectTo?: string;
  autoCheck?: boolean;
}) {
  const { navigate, basePaths } = useAuthUI();
  const sessionEmail = useAuthStore((s) => s.user?.email);
  const hydrateSession = useAuthStore((s) => s.hydrateSession);
  const signOut = useAuthStore((s) => s.signOut);
  const resolvedEmail = (sessionEmail || email || "").trim();
  const features = useAuthConfigStore((s) => s.features);
  const cooldownSeconds = resolveResendCooldownSeconds(features);
  const resendCooldown = useResendCooldown();
  const [feedback, setFeedback] = useState<VerifyEmailFeedback | null>(null);
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);

  const continueToApp = useCallback(async () => {
    const user = await hydrateSession();
    if (!user?.emailVerified) {
      setFeedback({
        tone: "info",
        message:
          "Email belum terverifikasi. Buka tautan di email, lalu coba lagi.",
      });
      return;
    }
    navigate(await resolvePostAuthRedirect(redirectTo));
  }, [hydrateSession, navigate, redirectTo]);

  useEffect(() => {
    if (!autoCheck) return;
    void continueToApp();
  }, [autoCheck, continueToApp]);

  async function handleResend() {
    if (!resolvedEmail) {
      setFeedback({
        tone: "destructive",
        message:
          "Alamat email tidak ditemukan. Masuk kembali untuk mengirim ulang.",
      });
      return;
    }
    setSending(true);
    setFeedback(null);
    try {
      const callbackURL = new URL("/verify-email", window.location.origin);
      callbackURL.searchParams.set("checked", "1");
      callbackURL.searchParams.set("email", resolvedEmail);
      if (redirectTo) callbackURL.searchParams.set("redirect", redirectTo);
      const res = await authClient.sendVerificationEmail({
        email: resolvedEmail,
        callbackURL: callbackURL.toString(),
      });
      if (res.error) {
        const message = res.error.message || "Gagal mengirim email verifikasi.";
        const remaining = readResendCooldownRemaining(message);
        if (remaining) resendCooldown.start(remaining);
        setFeedback({ tone: "destructive", message });
        return;
      }
      resendCooldown.start(cooldownSeconds);
      setFeedback({
        tone: "success",
        message: `Tautan verifikasi dikirim ke ${resolvedEmail}.`,
      });
    } catch (err) {
      setFeedback({
        tone: "destructive",
        message:
          err instanceof Error
            ? err.message
            : "Gagal mengirim email verifikasi.",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <VerifyEmailPanel
      email={resolvedEmail}
      showHeading={false}
      feedback={feedback}
      sending={sending}
      checking={checking}
      cooldownRemaining={resendCooldown.remaining}
      onResend={() => void handleResend()}
      onContinue={() => {
        setChecking(true);
        void continueToApp().finally(() => setChecking(false));
      }}
      onUseAnotherAccount={() => {
        void signOut().finally(() => {
          navigate(basePaths.signIn);
        });
      }}
    />
  );
}
