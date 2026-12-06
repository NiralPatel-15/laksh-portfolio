"use client";

import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import Input, { InputProps } from "./Input";

const PasswordInput = forwardRef<HTMLInputElement, InputProps>(
  ({ ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);

    const togglePassword = () => {
      setShowPassword((previous) => !previous);
    };

    return (
      <Input
        {...props}
        ref={ref}
        type={showPassword ? "text" : "password"}
        autoComplete={props.autoComplete ?? "current-password"}
        rightElement={
          <button
            type="button"
            className="ui-password-toggle"
            onClick={togglePassword}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        }
      />
    );
  },
);

PasswordInput.displayName = "PasswordInput";

export default PasswordInput;
