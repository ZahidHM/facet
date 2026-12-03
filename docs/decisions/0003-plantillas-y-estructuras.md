# 0003 — Plantillas con estructura propia

**Qué cambia:** Facet pasa de una plantilla (Atlas) a cinco aplicaciones completas. Cada una es un cambio de *estructura*, no solo de aspecto: los 9 temas (colores, forma, tipografía) se aplican sobre cualquiera de ellas.

| Plantilla | Mercado de referencia | Estructura | En móvil |
|---|---|---|---|
| **Atlas** | Paneles SaaS clásicos (AdminLTE, Tabler, Metronic) | Barra lateral + barra superior | Barra de pestañas y hoja «Más» |
| **Bazar** | Administración de tiendas (estilo Shopify) | Navegación superior, lista + panel de detalle | Pestañas inferiores; detalle en modal |
| **Sprint** | Gestión de proyectos (estilo Linear/Trello) | Riel de iconos + tablero kanban | Columnas con *scroll-snap*; menú «Mover a» |
| **Relay** | Correo/mensajería (estilo Superhuman/Intercom) | Tres paneles | Navegación en pila (lista → lectura) |
| **Lumen** | Sitios de producto (marketing/SaaS) | Página larga con encabezado | Menú desplegable |

**Todo funciona, nada decora:** formularios con validación, tablas con búsqueda/filtros/orden, descargas CSV reales, arrastrar y soltar con alternativa accesible, modales, avisos, contadores que se actualizan.

**Responsive por contenedor:** cada plantilla responde al ancho de su contenedor (`.fx-frame`), así que el mismo código sirve en la demo a pantalla completa, en el marco de teléfono, en las miniaturas y en la versión web escalada del teléfono.

**Registro:** `templates/screens.ts` describe cada plantilla (pantallas, iconos, miniaturas) y `templates/index.tsx` enlaza cada id con su componente. Agregar una plantilla = un componente + una entrada.

**La isla:** pasa a ser un control autónomo de la demo. Se arrastra y se lanza (inercia con rebote), recuerda su posición, se reubica al abrirse para no salirse de la pantalla y cambia Web ⇄ Móvil desde la pastilla cerrada. No lista las pantallas: ya se navegan dentro de la plantilla.

**Verificación:** `npm run e2e` ejecuta cinco auditorías (barrido de pantallas, componentes por tema, identidad/menús, anchos 320–1920 y las interacciones de cada plantilla).

**Límites conocidos:** el arrastre táctil de la isla no está cubierto por automatización (Playwright solo emula toques, no gestos); se verificó con ratón y eventos de puntero. Los datos de las demos son de ejemplo.
