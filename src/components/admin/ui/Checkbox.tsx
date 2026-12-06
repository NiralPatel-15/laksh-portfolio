"use client";

import { forwardRef, InputHTMLAttributes, useId } from "react";

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label: string;
  description?: string;
  error?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    { id, label, description, error, className = "", disabled, ...props },
    ref,
  ) => {
    const generatedId = useId();
    const checkboxId = id ?? generatedId;

    const descriptionId = `${checkboxId}-description`;
    const errorId = `${checkboxId}-error`;

    const describedBy = [description ? descriptionId : "", error ? errorId : ""]
      .filter(Boolean)
      .join(" ");

    return (
      <div className="ui-form-group">
        <label htmlFor={checkboxId} className="ui-checkbox-wrapper">
          <input
            ref={ref}
            id={checkboxId}
            type="checkbox"
            className={`ui-checkbox-input ${className}`.trim()}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy || undefined}
            {...props}
          />

          <span className="ui-checkbox" aria-hidden="true" />

          <span className="ui-checkbox-label">
            <span>{label}</span>

            {description && (
              <span id={descriptionId} className="ui-checkbox-description">
                {description}
              </span>
            )}
          </span>
        </label>

        {error && (
          <p id={errorId} className="ui-error" role="alert" aria-live="polite">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
