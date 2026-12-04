import type { ComponentProps, PointerEvent } from "react";
import { cx } from "../lib/cx";

const PRESSABLE = "button, [role=tab], summary, .fx-method";
/** Marca el control con data-pressed ~200 ms: en táctil el :active dura un parpadeo y casi no se ve; así el toque se nota igual que el hover en web. */
const press = (e: PointerEvent<HTMLDivElement>) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>(PRESSABLE);
  if (!t) return;
  t.setAttribute("data-pressed", "");
  setTimeout(() => t.removeAttribute("data-pressed"), 200);
};

/** Aplica un tema a TODO su contenido. Se pueden anidar o poner varios en la misma página. */
export function Theme({ id, className, onPointerDown, ...p }: ComponentProps<"div"> & { id: string }) {
  return <div data-fx-theme={id} className={cx("fx-root", className)} onPointerDown={(e) => { press(e); onPointerDown?.(e); }} onTouchStart={() => {}} {...p} />;
}
