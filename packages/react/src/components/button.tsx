import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

export type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "soft" | "ghost" | "outline" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  block?: boolean;
  loading?: boolean;
};

export function Button({ variant = "primary", size = "md", block, loading, className, children, disabled, type = "button", ...p }: ButtonProps) {
  return (
    <button type={type} disabled={disabled || loading} aria-busy={loading || undefined}
      className={cx("fx-btn", `fx-btn--${variant}`, size !== "md" && `fx-btn--${size}`, block && "fx-btn--block", className)} {...p}>
      {loading && <span className="fx-spin" aria-hidden />}
      {children}
    </button>
  );
}
