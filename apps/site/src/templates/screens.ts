import { Activity, BarChart3, Blocks, CalendarDays, CreditCard, Inbox, KanbanSquare, LayoutDashboard, LayoutList, Lock, Mail, Megaphone, MessageSquare, Package, Receipt, Send, Settings, Star, Tag, TrendingUp, Users, type LucideIcon } from "lucide-react";

export type ScreenMeta = { id: string; name: string; desc: string; Icon: LucideIcon };
export type TemplateMeta = {
  id: string; name: string; kind: string; layout: string; desc: string;
  screens: ScreenMeta[]; thumb: { web: string; phone: string };
};

/**
 * Plantillas: cada una es una aplicación completa con varias pantallas y una ESTRUCTURA propia
 * (barra lateral, navegación superior, riel + tablero, tres paneles, página larga), no solo otros colores.
 */
export const templates: TemplateMeta[] = [
  {
    id: "atlas", name: "Atlas", kind: "Panel de administración", layout: "Barra lateral · pestañas en móvil", thumb: { web: "resumen", phone: "clientes" },
    desc: "El panel clásico de un SaaS: indicadores, analítica, clientes con alta y edición, facturación con cambio de plan, ajustes y el kit de componentes.",
    screens: [
      { id: "resumen", name: "Resumen", desc: "Indicadores, gráficos y pedidos; exporta un CSV real.", Icon: LayoutDashboard },
      { id: "analitica", name: "Analítica", desc: "Series por periodo, canales y páginas con más tráfico.", Icon: BarChart3 },
      { id: "clientes", name: "Clientes", desc: "Búsqueda, filtros, orden, alta, edición y suspensión.", Icon: Users },
      { id: "facturacion", name: "Facturación", desc: "Plan, consumo, cambio de plan y facturas descargables.", Icon: CreditCard },
      { id: "componentes", name: "Componentes", desc: "El kit completo, navegable dentro de la propia app.", Icon: Blocks },
      { id: "ajustes", name: "Ajustes", desc: "Perfil, avisos y zona de riesgo con confirmación.", Icon: Settings },
      { id: "acceso", name: "Acceso", desc: "Inicio de sesión y registro con validación.", Icon: Lock },
    ],
  },
  {
    id: "bazar", name: "Bazar", kind: "Administración de tienda", layout: "Navegación superior · pestañas en móvil", thumb: { web: "pedidos", phone: "productos" },
    desc: "Pensada para comercio electrónico: pedidos con detalle lateral, catálogo con inventario editable y resumen de ventas. Sin barra lateral: todo cuelga de la navegación superior.",
    screens: [
      { id: "pedidos", name: "Pedidos", desc: "Pestañas por estado, búsqueda y panel de detalle.", Icon: Receipt },
      { id: "productos", name: "Productos", desc: "Catálogo con stock, precio y publicación.", Icon: Package },
      { id: "ventas", name: "Ventas", desc: "Ingresos, ticket medio y categorías.", Icon: TrendingUp },
    ],
  },
  {
    id: "sprint", name: "Sprint", kind: "Gestión de proyectos", layout: "Riel de iconos · tablero kanban", thumb: { web: "tablero", phone: "tablero" },
    desc: "Tablero kanban con tarjetas que se arrastran entre columnas (o se mueven desde un menú), vista de lista agrupada y el avance del ciclo.",
    screens: [
      { id: "tablero", name: "Tablero", desc: "Arrastrar y soltar, creación y detalle de tarjetas.", Icon: KanbanSquare },
      { id: "lista", name: "Lista", desc: "Tareas agrupadas por estado con responsable.", Icon: LayoutList },
      { id: "ciclo", name: "Ciclo", desc: "Avance, carga por persona y gráfico de quemado.", Icon: Activity },
    ],
  },
  {
    id: "relay", name: "Relay", kind: "Bandeja de mensajes", layout: "Tres paneles · navegación en pila en móvil", thumb: { web: "bandeja", phone: "bandeja" },
    desc: "Carpetas, lista de conversaciones y lectura en tres paneles. En el teléfono se convierte en navegación en pila. Redactar, destacar, archivar y buscar funcionan.",
    screens: [
      { id: "bandeja", name: "Bandeja", desc: "Conversaciones recibidas con lectura y respuesta.", Icon: Inbox },
      { id: "destacados", name: "Destacados", desc: "Solo lo marcado con estrella.", Icon: Star },
      { id: "enviados", name: "Enviados", desc: "Lo que ya enviaste.", Icon: Send },
    ],
  },
  {
    id: "lumen", name: "Lumen", kind: "Sitio de marketing", layout: "Página larga · menú desplegable en móvil", thumb: { web: "inicio", phone: "inicio" },
    desc: "La otra mitad del mercado: un sitio de producto con héroe, funciones, precios con interruptor mensual/anual, testimonios, preguntas y contacto.",
    screens: [
      { id: "inicio", name: "Inicio", desc: "Héroe, funciones, testimonios y preguntas.", Icon: Megaphone },
      { id: "precios", name: "Precios", desc: "Planes con interruptor mensual/anual.", Icon: Tag },
      { id: "contacto", name: "Contacto", desc: "Formulario con validación.", Icon: Mail },
    ],
  },
];

export const templateById = (id?: string) => templates.find((t) => t.id === id) ?? templates[0];
export const TEMPLATE_ID = templates[0].id;
export const demoHref = (screen?: string, device: "web" | "movil" = "web", template: string = TEMPLATE_ID) => `#/demo/${template}/${screen ?? templateById(template).screens[0].id}/${device}`;
export const allScreens = templates.flatMap((t) => t.screens.map((s) => ({ ...s, template: t })));
// iconos sin uso directo aquí pero exportados para las plantillas
export { CalendarDays, MessageSquare };
