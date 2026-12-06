"use client";

import React from "react";
import clsx from "clsx";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "outlined" | "glass";
  hover?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

export default function Card({
  children,
  className,
  variant = "default",
  hover = false,
  padding = "md",
}: CardProps) {
  return (
    <div
      className={clsx(
        "admin-card",
        `admin-card--${variant}`,
        `admin-card--padding-${padding}`,
        hover && "admin-card--hover",
        className,
      )}
    >
      {children}
    </div>
  );
}
