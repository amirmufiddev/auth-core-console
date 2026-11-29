import { Link } from "@tanstack/react-router";
import { SignedIn } from "@/components/better-auth";
import { AppLogo } from "@/components/layout/AppLogo";
import { WorkspaceSwitcher } from "@/components/layout/WorkspaceSwitcher";
import { useConsoleNav } from "@/hooks/use-console-nav";
import { NavSearch } from "./NavSearch";

export function HorizontalHeader() {
  const { logoHref } = useConsoleNav();

  return (
    <div className="flex flex-1 items-center gap-3 lg:gap-5">
      <Link to={logoHref} className="flex items-center gap-2 text-primary">
        <AppLogo showText size="sm" />
      </Link>
      <SignedIn>
        <WorkspaceSwitcher />
      </SignedIn>
      <NavSearch />
    </div>
  );
}
