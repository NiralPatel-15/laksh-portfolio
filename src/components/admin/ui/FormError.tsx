"use client";

import { AlertCircle } from "lucide-react";

interface FormErrorProps {
  message?: string | null;
  className?: string;
}

export default function FormError({ message, className = "" }: FormErrorProps) {
  if (!message) {
    return null;
  }

  const classes = ["ui-error", className].filter(Boolean).join(" ");

  return (
    <div className={classes} role="alert" aria-live="polite">
      <AlertCircle size={16} aria-hidden="true" />

      <span>{message}</span>
    </div>
  );
}
