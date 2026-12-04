import { Activity, AtSign, BarChart3, Blocks, BookOpen, Boxes, CalendarDays, Code2, CreditCard, Flag, FolderOpen, GanttChart, Gauge, Hash, History, Inbox, KanbanSquare, LayoutDashboard, LayoutGrid, LayoutList, LifeBuoy, Lock, Mail, Megaphone, MessageSquare, MessagesSquare, Package, PieChart, Receipt, Send, Settings, ShoppingCart, Sparkles, Star, Store, Table2, Tag, TrendingUp, Truck, Users, type LucideIcon } from "lucide-react";

export type ScreenMeta = { id: string; name: string; desc: string; Icon: LucideIcon };
export type TemplateMeta = {
  id: string; name: string; kind: string; layout: string; desc: string;
  family?: string; variant?: string; screens: ScreenMeta[]; thumb: { web: string; phone: string };
};

/**
 * Plantillas: cada una es una aplicación completa con varias pantallas y una ESTRUCTURA propia
 * (barra lateral, navegación superior, riel + tablero, tres paneles, página larga), no solo otros colores.
 */
const raw: TemplateMeta[] = [
  {
    id: "atlas", family: "atlas", variant: "Clásico", name: "Atlas", kind: "Panel de administración", layout: "Barra lateral · pestañas en móvil", thumb: { web: "resumen", phone: "clientes" },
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
    id: "bazar", family: "bazar", variant: "Clásico", name: "Bazar", kind: "Administración de tienda", layout: "Navegación superior · pestañas en móvil", thumb: { web: "pedidos", phone: "productos" },
    desc: "Pensada para comercio electrónico: pedidos con detalle lateral, catálogo con inventario editable y resumen de ventas. Sin barra lateral: todo cuelga de la navegación superior.",
    screens: [
      { id: "pedidos", name: "Pedidos", desc: "Pestañas por estado, búsqueda y panel de detalle.", Icon: Receipt },
      { id: "productos", name: "Productos", desc: "Catálogo con stock, precio y publicación.", Icon: Package },
      { id: "ventas", name: "Ventas", desc: "Ingresos, ticket medio y categorías.", Icon: TrendingUp },
    ],
  },
  {
    id: "sprint", family: "sprint", variant: "Clásico", name: "Sprint", kind: "Gestión de proyectos", layout: "Riel de iconos · tablero kanban", thumb: { web: "tablero", phone: "tablero" },
    desc: "Tablero kanban con tarjetas que se arrastran entre columnas (o se mueven desde un menú), vista de lista agrupada y el avance del ciclo.",
    screens: [
      { id: "tablero", name: "Tablero", desc: "Arrastrar y soltar, creación y detalle de tarjetas.", Icon: KanbanSquare },
      { id: "lista", name: "Lista", desc: "Tareas agrupadas por estado con responsable.", Icon: LayoutList },
      { id: "ciclo", name: "Ciclo", desc: "Avance, carga por persona y gráfico de quemado.", Icon: Activity },
    ],
  },
  {
    id: "relay", family: "relay", variant: "Clásico", name: "Relay", kind: "Bandeja de mensajes", layout: "Tres paneles · navegación en pila en móvil", thumb: { web: "bandeja", phone: "bandeja" },
    desc: "Carpetas, lista de conversaciones y lectura en tres paneles. En el teléfono se convierte en navegación en pila. Redactar, destacar, archivar y buscar funcionan.",
    screens: [
      { id: "bandeja", name: "Bandeja", desc: "Conversaciones recibidas con lectura y respuesta.", Icon: Inbox },
      { id: "destacados", name: "Destacados", desc: "Solo lo marcado con estrella.", Icon: Star },
      { id: "enviados", name: "Enviados", desc: "Lo que ya enviaste.", Icon: Send },
    ],
  },
  {
    id: "lumen", family: "lumen", variant: "Clásico", name: "Lumen", kind: "Sitio de marketing", layout: "Página larga · menú desplegable en móvil", thumb: { web: "inicio", phone: "inicio" },
    desc: "La otra mitad del mercado: un sitio de producto con héroe, funciones, precios con interruptor mensual/anual, testimonios, preguntas y contacto.",
    screens: [
      { id: "inicio", name: "Inicio", desc: "Héroe, funciones, testimonios y preguntas.", Icon: Megaphone },
      { id: "precios", name: "Precios", desc: "Planes con interruptor mensual/anual.", Icon: Tag },
      { id: "contacto", name: "Contacto", desc: "Formulario con validación.", Icon: Mail },
    ],
  },
  {
    id: "meridian", family: "atlas", variant: "Meridian", name: "Meridian", kind: "Panel de producto", layout: "Rail de iconos · cuadrícula bento · paleta de comandos", thumb: { web: "panel", phone: "equipo" },
    desc: "Panel de producto estilo Vercel/Linear: rail compacto, paleta de comandos (⌘K) y un tablero bento de módulos.",
    screens: [
      { id: "panel", name: "Panel", desc: "Módulos bento con métricas vivas.", Icon: LayoutDashboard },
      { id: "equipo", name: "Equipo", desc: "Miembros, roles e invitaciones.", Icon: Users },
      { id: "integraciones", name: "Integraciones", desc: "Conectar y desconectar servicios.", Icon: Blocks },
    ],
  },
  {
    id: "cobalt", family: "atlas", variant: "Cobalt", name: "Cobalt", kind: "Panel financiero", layout: "Dos niveles de navegación · tablas densas", thumb: { web: "pagos", phone: "balance" },
    desc: "Panel financiero estilo Stripe/Metronic: barra lateral con submenú contextual, pestañas internas, gráfico principal y tablas densas con detalle.",
    screens: [
      { id: "pagos", name: "Pagos", desc: "Cobros con filtros, estado y detalle.", Icon: CreditCard },
      { id: "clientes", name: "Clientes", desc: "Directorio con gasto y suscripciones.", Icon: Users },
      { id: "balance", name: "Balance", desc: "Saldo, liquidaciones y retiros.", Icon: TrendingUp },
    ],
  },
  {
    id: "kiosko", family: "bazar", variant: "Kiosko", name: "Kiosko", kind: "Punto de venta", layout: "Catálogo táctil + ticket lateral", thumb: { web: "cobro", phone: "catalogo" },
    desc: "Punto de venta estilo Square/Lightspeed: catálogo en mosaico, ticket de cobro, descuentos y cierre de turno.",
    screens: [
      { id: "cobro", name: "Cobro", desc: "Catálogo, ticket y cobro con cambio.", Icon: ShoppingCart },
      { id: "turnos", name: "Turnos", desc: "Ventas del turno y cierre de caja.", Icon: Receipt },
      { id: "catalogo", name: "Catálogo", desc: "Alta, precio y disponibilidad.", Icon: Package },
    ],
  },
  {
    id: "inventario", family: "bazar", variant: "Inventario", name: "Inventario", kind: "Inventario", layout: "Filtros laterales · tabla/cuadrícula", thumb: { web: "existencias", phone: "entradas" },
    desc: "Inventario estilo Shopify/Airtable: filtros por faceta a la izquierda, vista tabla o cuadrícula, ajustes de stock y alertas.",
    screens: [
      { id: "existencias", name: "Existencias", desc: "Filtros, vista dual y ajuste de stock.", Icon: Boxes },
      { id: "entradas", name: "Entradas", desc: "Recepción de mercancía por orden.", Icon: Truck },
      { id: "proveedores", name: "Proveedores", desc: "Directorio y condiciones.", Icon: Store },
    ],
  },
  {
    id: "cronos", family: "sprint", variant: "Cronos", name: "Cronos", kind: "Cronograma", layout: "Cronograma horizontal tipo Gantt", thumb: { web: "cronograma", phone: "carga" },
    desc: "Línea de tiempo estilo Asana/ClickUp: barras por tarea sobre un calendario con desplazamiento, hitos y dependencias.",
    screens: [
      { id: "cronograma", name: "Cronograma", desc: "Barras por tarea, hoy y dependencias.", Icon: GanttChart },
      { id: "hitos", name: "Hitos", desc: "Entregas clave con estado.", Icon: Flag },
      { id: "carga", name: "Carga", desc: "Capacidad semanal por persona.", Icon: Gauge },
    ],
  },
  {
    id: "hoja", family: "sprint", variant: "Hoja", name: "Hoja", kind: "Base de datos", layout: "Base de datos tipo hoja · grupos", thumb: { web: "tabla", phone: "galeria" },
    desc: "Tabla viva estilo Notion/Monday/Airtable: grupos plegables, celdas editables en línea, estados y vista galería.",
    screens: [
      { id: "tabla", name: "Tabla", desc: "Grupos, edición en línea y orden.", Icon: Table2 },
      { id: "galeria", name: "Galería", desc: "Las mismas filas como tarjetas.", Icon: LayoutGrid },
      { id: "resumen", name: "Resumen", desc: "Totales por estado y responsable.", Icon: PieChart },
    ],
  },
  {
    id: "charla", family: "relay", variant: "Charla", name: "Charla", kind: "Mensajería de equipo", layout: "Canales · conversación · composer", thumb: { web: "canales", phone: "directos" },
    desc: "Mensajería de equipo estilo Slack/Discord: canales y directos, flujo de mensajes con reacciones y composer con adjuntos.",
    screens: [
      { id: "canales", name: "Canales", desc: "Conversación por canal con reacciones.", Icon: Hash },
      { id: "directos", name: "Directos", desc: "Mensajes privados y presencia.", Icon: AtSign },
      { id: "hilos", name: "Hilos", desc: "Respuestas agrupadas por tema.", Icon: MessagesSquare },
    ],
  },
  {
    id: "soporte", family: "relay", variant: "Soporte", name: "Soporte", kind: "Mesa de ayuda", layout: "Cola · ticket · contexto del cliente", thumb: { web: "cola", phone: "metricas" },
    desc: "Mesa de ayuda estilo Zendesk/Intercom: cola con SLA, ticket con respuestas rápidas y ficha del cliente a la derecha.",
    screens: [
      { id: "cola", name: "Cola", desc: "Tickets con prioridad y SLA.", Icon: LifeBuoy },
      { id: "metricas", name: "Métricas", desc: "Tiempos de respuesta y satisfacción.", Icon: BarChart3 },
      { id: "base", name: "Base de conocimiento", desc: "Artículos buscables.", Icon: BookOpen },
    ],
  },
  {
    id: "dossier", family: "lumen", variant: "Dossier", name: "Dossier", kind: "Documentación", layout: "Documentación · árbol + contenido + índice", thumb: { web: "guia", phone: "referencia" },
    desc: "Documentación estilo Stripe/Mintlify: árbol de navegación, contenido con bloques de código copiables y tabla de contenidos que sigue el scroll.",
    screens: [
      { id: "guia", name: "Guía", desc: "Inicio rápido con código copiable.", Icon: BookOpen },
      { id: "referencia", name: "Referencia", desc: "Endpoints con parámetros y ejemplos.", Icon: Code2 },
      { id: "cambios", name: "Cambios", desc: "Historial de versiones.", Icon: History },
    ],
  },
  {
    id: "folio", family: "lumen", variant: "Folio", name: "Folio", kind: "Portafolio", layout: "Editorial · tipografía grande · casos", thumb: { web: "portada", phone: "proyectos" },
    desc: "Portafolio de estudio estilo Framer/Awwwards: tipografía de gran tamaño, cuadrícula de casos y página de caso.",
    screens: [
      { id: "portada", name: "Portada", desc: "Manifiesto, casos y clientes.", Icon: Sparkles },
      { id: "proyectos", name: "Proyectos", desc: "Filtro por disciplina y caso abierto.", Icon: FolderOpen },
      { id: "contacto", name: "Contacto", desc: "Brief con validación.", Icon: Mail },
    ],
  },
];

// agrupadas por familia (la clásica primero), en el orden en que aparecen las familias
const famOrder = [...new Set(raw.map((t) => t.family!))];
export const templates: TemplateMeta[] = [...raw].sort((a, b) => famOrder.indexOf(a.family!) - famOrder.indexOf(b.family!));

/** Tipos de plantilla: cada uno agrupa sus variantes (la clásica primero). */
const FAMILY_NAMES: Record<string, string> = { atlas: "Panel de administración", bazar: "Tienda", sprint: "Proyectos", relay: "Mensajes", lumen: "Sitio web" };
export const families = famOrder.map((id) => ({ id, name: FAMILY_NAMES[id] ?? id, variants: templates.filter((t) => t.family === id) }));

export const templateById = (id?: string) => templates.find((t) => t.id === id) ?? templates[0];
export const TEMPLATE_ID = templates[0].id;
export const demoHref = (screen?: string, device: "web" | "movil" = "web", template: string = TEMPLATE_ID) => `#/demo/${template}/${screen ?? templateById(template).screens[0].id}/${device}`;
export const allScreens = templates.flatMap((t) => t.screens.map((s) => ({ ...s, template: t })));
// iconos sin uso directo aquí pero exportados para las plantillas
export { CalendarDays, MessageSquare };
