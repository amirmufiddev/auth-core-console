import { Loader2, Mail, MailCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export interface VerifyEmailFeedback {
  tone: "destructive" | "success" | "info";
  message: string;
}

export function VerifyEmailPanel({
  email,
  feedback,
  sending,
  checking,
  cooldownRemaining = 0,
  showHeading = true,
  onResend,
  onContinue,
  onUseAnotherAccount,
}: {
  email: string;
  feedback: VerifyEmailFeedback | null;
  sending: boolean;
  checking: boolean;
  cooldownRemaining?: number;
  showHeading?: boolean;
  onResend: () => void;
  onContinue: () => void;
  onUseAnotherAccount: () => void;
}) {
  return (
    <div className="w-full space-y-5">
      {showHeading && (
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
            Verifikasi Email
          </h1>
          <p className="text-sm text-muted-foreground">
            Akun berhasil masuk. Verifikasi alamat email sebelum melanjutkan.
          </p>
        </div>
      )}

      {feedback && (
        <Alert color={feedback.tone} variant="soft">
          {feedback.tone === "success" ? (
            <MailCheck className="h-4 w-4" />
          ) : (
            <Mail className="h-4 w-4" />
          )}
          <div className="flex-1">
            <AlertTitle className="text-sm">
              {feedback.tone === "success"
                ? "Email terkirim"
                : feedback.tone === "info"
                  ? "Menunggu verifikasi"
                  : "Gagal mengirim"}
            </AlertTitle>
            <AlertDescription className="text-xs">
              {feedback.message}
            </AlertDescription>
          </div>
        </Alert>
      )}

      <div className="space-y-2.5">
        <Button
          type="button"
          color="primary"
          className="h-11 w-full"
          disabled={sending || !email || cooldownRemaining > 0}
          onClick={onResend}
        >
          {sending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Mail className="mr-2 h-4 w-4" />
          )}
          {cooldownRemaining > 0
            ? `Kirim ulang dalam ${cooldownRemaining} dtk`
            : "Kirim ulang email verifikasi"}
        </Button>
        <Button
          type="button"
          variant="outline"
          color="secondary"
          className="h-11 w-full"
          disabled={checking}
          onClick={onContinue}
        >
          {checking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Saya sudah verifikasi
        </Button>
        <button
          type="button"
          className="w-full cursor-pointer text-center text-xs font-semibold text-muted-foreground hover:text-primary"
          onClick={onUseAnotherAccount}
        >
          Gunakan akun lain
        </button>
      </div>
    </div>
  );
}
