import { Blocks, LayoutDashboard, Lock, Settings, Users, type LucideIcon } from "lucide-react";

/** Pantallas de la plantilla Atlas. Son páginas de UNA plantilla, no plantillas distintas. */
export const SCREENS: { id: string; name: string; desc: string; Icon: LucideIcon }[] = [
  { id: "resumen", name: "Resumen", desc: "Indicadores, gráficos y pedidos recientes.", Icon: LayoutDashboard },
  { id: "clientes", name: "Clientes", desc: "Tabla con búsqueda, filtros, paginación y alta en modal.", Icon: Users },
  { id: "componentes", name: "Componentes", desc: "El kit completo, navegable dentro de la propia app.", Icon: Blocks },
  { id: "ajustes", name: "Ajustes", desc: "Perfil, avisos y zona de riesgo con confirmación.", Icon: Settings },
  { id: "acceso", name: "Acceso", desc: "Inicio de sesión y registro.", Icon: Lock },
];

export const templates = [
  { id: "atlas", name: "Atlas", kind: "Panel de administración", desc: "Una aplicación completa con sesión, panel, clientes, ajustes y el kit de componentes. Barra lateral en escritorio y barra de pestañas en el teléfono.", screens: SCREENS },
] as const;
export const TEMPLATE_ID = templates[0].id;
export const demoHref = (screen = "resumen", device: "web" | "movil" = "web", template: string = TEMPLATE_ID) => `#/demo/${template}/${screen}/${device}`;
