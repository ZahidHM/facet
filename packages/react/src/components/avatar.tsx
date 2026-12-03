import type { ReactNode } from "react";
import { cx } from "../lib/cx";

const initials = (n: string) => n.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
export function Avatar({ name, src, size = "md", online }: { name: string; src?: string; size?: "sm" | "md" | "lg"; online?: boolean }) {
  return <span className={cx("fx-avatar", size !== "md" && `fx-avatar--${size}`)} title={name} role="img" aria-label={name}>{src ? <img src={src} alt="" /> : initials(name)}{online && <i className="fx-avatar__dot" />}</span>;
}
export const AvatarGroup = ({ children }: { children: ReactNode }) => <span className="fx-avatars">{children}</span>;
