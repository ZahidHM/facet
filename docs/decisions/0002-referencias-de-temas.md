# 0002 — Plantillas nuevas y referencias

**Cambio:** se eliminan Terminal, Brutal y Swiss. Se añaden Tonal, Ledger y Emerald. Siguen siendo 9: Aurora, Obsidian, Paper, Tonal, Liquid Glass, Mesh, Ledger, Emerald y Nord Soft.

**Criterio:** cada plantilla nueva debe cambiar la *estructura* visual (cómo se separan las superficies, la forma, el layout), no solo el color, y distinguirse de las seis que se conservan.

| Plantilla | Referencia (inspiración, no copia) | Qué toma | Qué la distingue |
|---|---|---|---|
| **Tonal** | Material 3 Expressive (Google) | Jerarquía por color de contenedor en lugar de bordes y sombras; formas amplias; botones en píldora | Sin sombras, tarjetas de 28 px, paleta baya sobre rosa claro, Roboto Flex |
| **Ledger** | AdminLTE, CoreUI, Tabler, Metronic (los paneles más usados) | Barra lateral oscura con contenido claro; densidad; tabla y formulario clásicos | Layout a dos tonos (token `side`), azul cobalto, Source Sans 3 |
| **Emerald** | Estilo del panel de Supabase | Casi monocromo con un único color vivo; bordes finos en lugar de sombras; oscuro no negro puro | Verde-negro entintado, líneas verdes translúcidas, lateral más oscuro, Geist |

**Descartado:** claymorphism. Las fuentes consultadas indican que su relleno generoso resta densidad y encaja mejor en onboarding y productos de consumo que en paneles de datos.

**Cambio de sistema:** `Theme.side` (opcional) permite una barra lateral con colores propios. Se emite como un bloque `[data-fx-theme] .fx-side` que reasigna `--fx-fg`, `--fx-muted`, `--fx-line` y `--fx-accent` solo dentro de ella, de modo que nav, marca e insignias se adaptan sin tocar componentes. La prueba de contraste valida también el lateral.

**Limitaciones:** las hex de Supabase y las pautas de Material provienen de documentación de terceros y de la guía oficial de Android; no se verificaron contra los productos en vivo. Los roles de color de Tonal son una aproximación manual de la paleta tonal de M3, no una generación con el algoritmo HCT.

**Fuentes consultadas**
- Material 3 Expressive: <https://developer.android.com/design/ui/wear/guides/get-started/design-language>
- Patrón de lateral oscuro de AdminLTE 4: <https://adminlte.io/blog/adminlte-vs-coreui-vs-tabler/>
- Panorama de plantillas de administración 2026: <https://adminlte.io/blog/dashboard-templates/>
- Claymorphism y su ajuste a dashboards: <https://trends.daisyui.com/trend/claymorphism/>
- Sistema de diseño de Supabase: <https://supabase.com/design-system>
