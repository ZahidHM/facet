import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

export type Tone = "neutral" | "accent" | "ok" | "warn" | "bad";
export function Badge({ tone = "neutral", variant = "soft", dot, className, children, ...p }: ComponentProps<"span"> & { tone?: Tone; variant?: "soft" | "solid" | "outline"; dot?: boolean }) {
  return <span className={cx("fx-badge", tone !== "neutral" && `fx-badge--${tone}`, variant !== "soft" && `fx-badge--${variant}`, className)} {...p}>{dot && <i className="fx-badge__dot" />}{children}</span>;
}
