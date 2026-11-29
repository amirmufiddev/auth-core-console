import { Fingerprint } from "lucide-react";
import { resolvePostAuthRedirect } from "@/lib/console-home";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthUI } from "@/components/better-auth/auth-ui-provider";
import { Button } from "@/components/ui/button";
import { useAuthFormFeedback } from "@/components/better-auth/auth/auth-form-feedback";

export function PasskeyButton({
  redirectTo,
}: {
  redirectTo?: string;
}) {
  const { features, navigate } = useAuthUI();
  const signInWithPasskey = useAuthStore((s) => s.signInWithPasskey);
  const { clearFeedback, setError } = useAuthFormFeedback();

  if (!features.passkey?.enabled) return null;

  return (
    <Button
      type="button"
      variant="outline"
      color="secondary"
      className="w-full"
      onClick={async () => {
        clearFeedback();
        try {
          await signInWithPasskey();
          navigate(await resolvePostAuthRedirect(redirectTo));
        } catch (err) {
          setError(err instanceof Error ? err.message : "Passkey gagal.");
        }
      }}
    >
      <Fingerprint className="mr-2 h-4 w-4 text-primary" />
      Masuk dengan Passkey (WebAuthn)
    </Button>
  );
}
