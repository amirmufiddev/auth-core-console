import { Icon } from "@iconify/react";
import { Sparkles, UserCheck, Wallet } from "lucide-react";
import { type BetterAuthFeatureId } from "@/config/better-auth.config";
import { cn } from "@/lib/utils";
import { resolvePostAuthRedirect } from "@/lib/console-home";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthUI } from "@/components/better-auth/auth-ui-provider";
import { Button } from "@/components/ui/button";
import { useAuthFormFeedback } from "@/components/better-auth/auth/auth-form-feedback";

export const SOCIAL_PROVIDER_CATALOG: Array<{
  id: BetterAuthFeatureId;
  provider: string;
  label: string;
  icon: string;
}> = [
  {
    id: "socialGoogle",
    provider: "google",
    label: "Google",
    icon: "flat-color-icons:google",
  },
  {
    id: "socialGithub",
    provider: "github",
    label: "GitHub",
    icon: "mdi:github",
  },
  {
    id: "socialMicrosoft",
    provider: "microsoft",
    label: "Microsoft",
    icon: "logos:microsoft-icon",
  },
  {
    id: "socialApple",
    provider: "apple",
    label: "Apple",
    icon: "ic:baseline-apple",
  },
  {
    id: "socialDiscord",
    provider: "discord",
    label: "Discord",
    icon: "logos:discord-icon",
  },
  {
    id: "socialGitlab",
    provider: "gitlab",
    label: "GitLab",
    icon: "logos:gitlab-icon",
  },
  {
    id: "socialSlack",
    provider: "slack",
    label: "Slack",
    icon: "logos:slack-icon",
  },
  {
    id: "socialLinkedin",
    provider: "linkedin",
    label: "LinkedIn",
    icon: "logos:linkedin-icon",
  },
  {
    id: "socialTwitter",
    provider: "twitter",
    label: "X / Twitter",
    icon: "ri:twitter-x-fill",
  },
  { id: "socialFigma", provider: "figma", label: "Figma", icon: "logos:figma" },
  {
    id: "socialNotion",
    provider: "notion",
    label: "Notion",
    icon: "simple-icons:notion",
  },
  {
    id: "socialLinear",
    provider: "linear",
    label: "Linear",
    icon: "simple-icons:linear",
  },
  {
    id: "socialVercel",
    provider: "vercel",
    label: "Vercel",
    icon: "simple-icons:vercel",
  },
];

export function ProviderButtons({ redirectTo }: { redirectTo?: string }) {
  const { features, navigate } = useAuthUI();
  const signInWithSocial = useAuthStore((s) => s.signInWithSocial);
  const signInAnonymous = useAuthStore((s) => s.signInAnonymous);
  const { clearFeedback, setError } = useAuthFormFeedback();

  const activeSocials = SOCIAL_PROVIDER_CATALOG.filter(
    (s) => features[s.id]?.enabled,
  );
  const oneTapEnabled = Boolean(features.oneTap?.enabled);
  const siweEnabled = Boolean(features.siwe?.enabled);
  const anonymousEnabled = Boolean(features.anonymous?.enabled);

  if (
    activeSocials.length === 0 &&
    !oneTapEnabled &&
    !siweEnabled &&
    !anonymousEnabled
  ) {
    return null;
  }

  const handleSocial = async (provider: string, id: BetterAuthFeatureId) => {
    clearFeedback();
    try {
      await signInWithSocial(provider, id, redirectTo);
      // OAuth browser redirect: session belum ada di tab ini — jangan panggil portal API.
      if (!useAuthStore.getState().user) {
        return;
      }
      navigate(await resolvePostAuthRedirect(redirectTo));
    } catch (err) {
      setError(err instanceof Error ? err.message : "OAuth sign-in gagal.");
    }
  };

  return (
    <div className="grid grid-cols-1 gap-2">
      {activeSocials.length > 0 && (
        <div
          className={cn(
            "grid gap-2",
            activeSocials.length === 1 ? "grid-cols-1" : "grid-cols-2",
          )}
        >
          {activeSocials.map((social, index) => {
            const isLoneLastRow =
              activeSocials.length > 1 &&
              activeSocials.length % 2 === 1 &&
              index === activeSocials.length - 1;

            return (
              <Button
                key={social.id}
                type="button"
                className={cn(
                  "h-11 w-full rounded-lg border-border bg-card text-default-700 hover:bg-default-200 hover:text-default-700",
                  isLoneLastRow &&
                    "col-span-2 w-[calc(50%-0.25rem)] justify-self-center",
                )}
                color="secondary"
                variant="outline"
                onClick={() => void handleSocial(social.provider, social.id)}
              >
                <Icon icon={social.icon} className="mr-2 h-6 w-6 shrink-0" />
                Sign in with {social.label}
              </Button>
            );
          })}
        </div>
      )}

      {oneTapEnabled && (
        <Button
          type="button"
          variant="soft"
          color="info"
          onClick={() => void handleSocial("google", "socialGoogle")}
        >
          <Sparkles className="mr-2 h-4 w-4" />
          Google One Tap
        </Button>
      )}

      {siweEnabled && (
        <Button
          type="button"
          variant="outline"
          color="secondary"
          onClick={() => void handleSocial("ethereum", "siwe")}
        >
          <Wallet className="mr-2 h-4 w-4" />
          Sign In With Ethereum (SIWE)
        </Button>
      )}

      {anonymousEnabled && (
        <Button
          type="button"
          variant="ghost"
          color="secondary"
          onClick={async () => {
            clearFeedback();
            try {
              await signInAnonymous();
              navigate(await resolvePostAuthRedirect(redirectTo));
            } catch (err) {
              setError(
                err instanceof Error ? err.message : "Anonymous sign-in gagal.",
              );
            }
          }}
        >
          <UserCheck className="mr-2 h-4 w-4" />
          Lanjut sebagai Guest (Anonymous)
        </Button>
      )}
    </div>
  );
}
