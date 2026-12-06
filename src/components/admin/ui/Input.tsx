"use client";

import { forwardRef, InputHTMLAttributes, ReactNode, useId } from "react";

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  label?: string;
  error?: string;
  helperText?: string;

  leftIcon?: ReactNode;
  rightElement?: ReactNode;

  requiredMark?: boolean;

  fullWidth?: boolean;

  containerClassName?: string;
  inputClassName?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,

      label,
      error,
      helperText,

      leftIcon,
      rightElement,

      requiredMark = false,
      fullWidth = true,

      containerClassName = "",
      inputClassName = "",

      className,

      disabled,

      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    const helperId = `${inputId}-helper`;
    const errorId = `${inputId}-error`;

    const describedBy = [helperText ? helperId : "", error ? errorId : ""]
      .filter(Boolean)
      .join(" ");

    const wrapperClasses = ["ui-form-group", containerClassName]
      .filter(Boolean)
      .join(" ");

    const inputClasses = [
      "ui-input",

      leftIcon ? "has-left-icon" : "",

      rightElement ? "has-right-icon" : "",

      fullWidth ? "ui-full-width" : "",

      error ? "ui-input-error" : "",

      disabled ? "ui-input-disabled" : "",

      inputClassName,
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className={wrapperClasses}>
        {label && (
          <label htmlFor={inputId} className="ui-label">
            {label}

            {requiredMark && (
              <span className="ui-required" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}

        <div className="ui-field">
          {leftIcon && (
            <span className="ui-field-icon-left" aria-hidden="true">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            className={inputClasses}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy || undefined}
            {...props}
          />

          {rightElement && (
            <div className="ui-field-icon-right" aria-hidden="true">
              {rightElement}
            </div>
          )}
        </div>

        {!error && helperText && (
          <p id={helperId} className="ui-helper-text">
            {helperText}
          </p>
        )}

        {error && (
          <p id={errorId} className="ui-error" role="alert" aria-live="polite">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
