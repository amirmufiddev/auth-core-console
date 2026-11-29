import * as React from "react";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DEFAULT_PASSWORD_REQUIREMENTS,
  type PasswordRequirement,
} from "./password-requirements";

interface PasswordInputProps
  extends Omit<React.ComponentProps<typeof Input>, "type"> {
  showRequirements?: boolean;
  requirements?: PasswordRequirement[];
}

export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(
  (
    {
      className,
      showRequirements = false,
      requirements = DEFAULT_PASSWORD_REQUIREMENTS,
      value,
      onChange,
      ...props
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const [internalValue, setInternalValue] = React.useState(
      (value as string) || "",
    );

    React.useEffect(() => {
      if (value !== undefined) {
        setInternalValue(value as string);
      }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setInternalValue(e.target.value);
      if (onChange) {
        onChange(e);
      }
    };

    const allValid =
      showRequirements &&
      internalValue.length > 0 &&
      requirements.every((req) => req.validator(internalValue));

    return (
      <div className="w-full space-y-3">
        <div className="relative flex items-center">
          <Input
            ref={ref}
            type={showPassword ? "text" : "password"}
            value={value}
            onChange={handleChange}
            className={cn("pr-16", className)}
            {...props}
          />
          <div className="absolute right-2.5 flex items-center gap-1.5 text-muted-foreground">
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="cursor-pointer rounded p-1 transition-colors hover:text-foreground"
              title={showPassword ? "Sembunyikan Password" : "Tampilkan Password"}
              aria-label={
                showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
              }
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
            {allValid && (
              <CheckCircle2 className="size-4 fill-success/20 text-success" />
            )}
          </div>
        </div>

        {showRequirements && (
          <div className="space-y-1.5 pt-1">
            <p className="text-xs font-semibold text-muted-foreground">
              Password harus mengandung:
            </p>
            <div className="grid grid-cols-1 gap-1 text-xs">
              {requirements.map((req, index) => {
                const isValid =
                  internalValue.length > 0 && req.validator(internalValue);
                return (
                  <div
                    key={index}
                    className={cn(
                      "flex items-center gap-2 transition-colors",
                      isValid
                        ? "font-medium text-success"
                        : "text-muted-foreground",
                    )}
                  >
                    {isValid ? (
                      <CheckCircle2 className="size-3.5 text-success" />
                    ) : (
                      <Circle className="size-3.5 text-muted-foreground/50" />
                    )}
                    <span>{req.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  },
);

PasswordInput.displayName = "PasswordInput";