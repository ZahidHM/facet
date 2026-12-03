import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

/** Aplica un tema a TODO su contenido. Se pueden anidar o poner varios en la misma página. */
export function Theme({ id, className, ...p }: ComponentProps<"div"> & { id: string }) {
  return <div data-fx-theme={id} className={cx("fx-root", className)} {...p} />;
}
