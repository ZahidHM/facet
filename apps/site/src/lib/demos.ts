import type { ComponentType } from "react";

export type Meta = { title: string; group: string; desc: string };
const mods = import.meta.glob<{ default: ComponentType; meta: Meta }>("../demos/*.tsx", { eager: true });
const raws = import.meta.glob<string>("../demos/*.tsx", { eager: true, query: "?raw", import: "default" });

export const GROUPS = ["Acciones", "Contenedores", "Formularios", "Datos", "Navegación", "Feedback", "Pagos", "Especiales"];
export const demos = Object.entries(mods).map(([path, m]) => ({
  id: path.split("/").pop()!.replace(".tsx", ""), ...m.meta, Demo: m.default,
  code: raws[path].replace(/^export const meta = .*\n/, "").trim(),
}));
export const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
