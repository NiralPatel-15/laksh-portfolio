"use client";

import React, { ReactNode } from "react";

interface ButtonProps {
  children: ReactNode;
}

export default function Button({ children }: ButtonProps) {
  return (
    <button className="bg-red-600 px-6 py-3 rounded-xl text-white font-semibold hover:bg-red-700 transition-all duration-300">
      {children}
    </button>
  );
}
