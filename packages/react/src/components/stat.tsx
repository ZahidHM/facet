import type { ReactNode } from "react";
import { Card } from "./card";
import { cx } from "../lib/cx";

export function Stat({ label, value, delta, footer }: { label: string; value: ReactNode; delta?: number; footer?: ReactNode }) {
  return (
    <Card>
      <div className="fx-row fx-stat__head"><span className="fx-label">{label}</span><span className="fx-spacer" />{delta !== undefined && <span className={cx("fx-delta", delta >= 0 ? "fx-delta--up" : "fx-delta--down")}>{delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}%</span>}</div>
      <div className="fx-stat__value">{value}</div>{footer}
    </Card>
  );
}
