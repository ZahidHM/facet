import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";

export function Alert({ tone = "accent", title, icon, children }: { tone?: "accent" | "ok" | "warn" | "bad"; title?: string; icon?: ReactNode; children?: ReactNode }) {
  return <div role={tone === "bad" ? "alert" : "status"} className={cx("fx-alert", tone !== "accent" && `fx-alert--${tone}`)}>{icon}<div>{title && <div className="fx-alert__title">{title}</div>}{children}</div></div>;
}
export const Progress = ({ value, label }: { value: number; label: string }) => <div className="fx-progress" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${value}%` }} /></div>;
export const Spinner = ({ label = "Cargando" }: { label?: string }) => <span className="fx-spin" role="status" aria-label={label} />;
export const Skeleton = ({ className, style }: ComponentProps<"span">) => <span className={cx("fx-skel", className)} style={style} aria-hidden />;
export const Tooltip = ({ text, children }: { text: string; children: ReactNode }) => <span className="fx-tip" data-tip={text}>{children}</span>;
export const Toast = ({ icon, title, children, action }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) => (
  <div className="fx-toast" role="status">{icon}<div style={{ flex: 1 }}><b>{title}</b>{children && <div className="fx-muted" style={{ fontSize: ".9em" }}>{children}</div>}</div>{action}</div>
);
