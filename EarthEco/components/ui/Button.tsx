"use client";

import React from "react";

type Variant = "primary" | "outline" | "copper";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: React.ReactNode;
}

const variantStyles: Record<Variant, React.CSSProperties> = {
  primary: {
    background: "#FFFFFF",
    color: "#111827",
    border: "1px solid #E5E7EB",
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
  },

  outline: {
    background: "#FFFFFF",
    color: "#374151",
    border: "1px solid #D1D5DB",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },

  copper: {
    background: "#22C55E",
    color: "#FFFFFF",
    border: "1px solid #22C55E",
    boxShadow: "0 2px 8px rgba(34,197,94,0.25)",
  },
};

const sizeStyles: Record<Size, React.CSSProperties> = {
  sm: {
    padding: "8px 16px",
    fontSize: 13,
  },
  md: {
    padding: "10px 20px",
    fontSize: 14,
  },
  lg: {
    padding: "14px 28px",
    fontSize: 15,
  },
};

export default function Button({
  variant = "primary",
  size = "md",
  children,
  style,
  ...props
}: ButtonProps) {
  return (
    <button
      style={{
        fontFamily: "Inter, sans-serif",
        fontWeight: 600,
        borderRadius: 10,
        cursor: "pointer",
        transition: "all 0.25s ease",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        outline: "none",
        ...variantStyles[variant],
        ...sizeStyles[size],
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 8px 18px rgba(0,0,0,0.12)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        if (variant === "primary") {
          e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.08)";
        } else if (variant === "outline") {
          e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)";
        } else {
          e.currentTarget.style.boxShadow =
            "0 2px 8px rgba(34,197,94,0.25)";
        }
      }}
      {...props}
    >
      {children}
    </button>
  );
}