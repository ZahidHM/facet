import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

export type CardProps = Omit<ComponentProps<"div">, "title"> & { variant?: "glass" | "flat" | "elevated" | "outline" | "accent"; title?: ReactNode; action?: ReactNode };

export function Card({ variant = "glass", title, action, className, children, ...p }: CardProps) {
  return (
    <div className={cx("fx-card", variant !== "glass" && `fx-card--${variant}`, !!title && "fx-card--pad", className)} {...p}>
      {title && <div className="fx-card__head"><h3 className="fx-card__title">{title}</h3>{action}</div>}
      <div className="fx-card__body">{children}</div>
    </div>
  );
}
