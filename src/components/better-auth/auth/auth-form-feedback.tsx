import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Info,
  type LucideIcon,
} from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";

export type AuthFormFeedbackTone = "destructive" | "success" | "info";

export interface AuthFormFeedbackState {
  tone: AuthFormFeedbackTone;
  message: string;
  title?: string;
}

interface AuthFormFeedbackContextValue {
  feedback: AuthFormFeedbackState | null;
  clearFeedback: () => void;
  setError: (message: string, title?: string) => void;
  setSuccess: (message: string, title?: string) => void;
  setInfo: (message: string, title?: string) => void;
}

const AuthFormFeedbackContext =
  React.createContext<AuthFormFeedbackContextValue | null>(null);

const TONE_META: Record<
  AuthFormFeedbackTone,
  { title: string; Icon: LucideIcon }
> = {
  destructive: { title: "Gagal", Icon: AlertCircle },
  success: { title: "Berhasil", Icon: CheckCircle2 },
  info: { title: "Informasi", Icon: Info },
};

export function AuthFormFeedbackProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [feedback, setFeedback] = React.useState<AuthFormFeedbackState | null>(
    null,
  );

  const value = React.useMemo<AuthFormFeedbackContextValue>(
    () => ({
      feedback,
      clearFeedback: () => setFeedback(null),
      setError: (message, title = TONE_META.destructive.title) =>
        setFeedback({ tone: "destructive", message, title }),
      setSuccess: (message, title = TONE_META.success.title) =>
        setFeedback({ tone: "success", message, title }),
      setInfo: (message, title = TONE_META.info.title) =>
        setFeedback({ tone: "info", message, title }),
    }),
    [feedback],
  );

  return (
    <AuthFormFeedbackContext.Provider value={value}>
      {children}
    </AuthFormFeedbackContext.Provider>
  );
}

export function useAuthFormFeedback(): AuthFormFeedbackContextValue {
  const ctx = React.useContext(AuthFormFeedbackContext);
  if (!ctx) {
    throw new Error(
      "useAuthFormFeedback harus dipakai di dalam AuthFormFeedbackProvider.",
    );
  }
  return ctx;
}

export function useOptionalAuthFormFeedback():
  | AuthFormFeedbackContextValue
  | null {
  return React.useContext(AuthFormFeedbackContext);
}

export function AuthFormFeedbackSlot({ className }: { className?: string }) {
  const { feedback, clearFeedback } = useAuthFormFeedback();
  return (
    <AuthFormFeedbackAlert
      feedback={feedback}
      onDismiss={clearFeedback}
      className={className}
    />
  );
}

export function AuthFormFeedbackAlert({
  feedback,
  onDismiss,
  className,
}: {
  feedback: AuthFormFeedbackState | null;
  onDismiss?: () => void;
  className?: string;
}) {
  if (!feedback) return null;
  const meta = TONE_META[feedback.tone];
  const Icon = meta.Icon;

  return (
    <Alert
      color={feedback.tone}
      variant="soft"
      dismissible={Boolean(onDismiss)}
      onDismiss={onDismiss}
      className={className}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <div>
        <AlertTitle className="text-sm">
          {feedback.title ?? meta.title}
        </AlertTitle>
        <AlertDescription className="text-xs">{feedback.message}</AlertDescription>
      </div>
    </Alert>
  );
}