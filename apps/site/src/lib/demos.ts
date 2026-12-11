import type { ComponentType } from "react";

export type Meta = { title: string; group: string; desc: string };
const mods = import.meta.glob<{ default: ComponentType; meta: Meta }>("../demos/*.tsx", { eager: true });
const raws = import.meta.glob<string>("../demos/*.tsx", { eager: true, query: "?raw", import: "default" });

export const GROUPS = ["Acciones", "Contenedores", "Formularios", "Fechas", "Editor", "Datos", "Gráficos", "Mapas", "Chat", "Navegación", "Feedback", "Móvil", "Gestos", "Objetos", "Pagos", "Texto", "Efectos", "Fondos"];
export const demos = Object.entries(mods).map(([path, m]) => ({
  id: path.split("/").pop()!.replace(".tsx", ""), ...m.meta, Demo: m.default,
  code: raws[path].replace(/^export const meta = .*\n/, "").trim(),
}));
export const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Para qué sirve cada tipo: se muestra en el índice de la página de componentes. */
export const GROUP_INFO: Record<string, string> = {
  Acciones: "Botones y menús para que el usuario haga algo.",
  Contenedores: "Tarjetas, paneles y bloques que agrupan contenido.",
  Formularios: "Campos para escribir, elegir o validar datos.",
  Fechas: "Calendarios y selectores de fecha y hora.",
  Editor: "Texto enriquecido y cajas de comentarios.",
  Datos: "Tablas, listas y paneles con cifras.",
  Gráficos: "Gráficas y visualizaciones de datos.",
  Mapas: "Mapas, marcadores y localizador de tiendas.",
  Chat: "Conversaciones, asistentes y caja de mensaje.",
  Navegación: "Menús, pestañas y cabeceras para moverse por la app.",
  Feedback: "Avisos, diálogos y estados de carga.",
  Móvil: "Hojas, deslizar y barras pensadas para pantallas táctiles.",
  Gestos: "Controles que se arrastran, mantienen o rascan.",
  Objetos: "Entradas, etiquetas y tarjetas con aspecto de objeto real.",
  Pagos: "Flujo de cobro: tarjeta, método, importe y comprobante.",
  Texto: "Titulares y textos con animación.",
  Efectos: "Destellos e interacciones sobre tarjetas y bordes.",
  Fondos: "Fondos animados para secciones y portadas.",
};
