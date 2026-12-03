# Facet

9 plantillas UI premium, componentes y paneles admin. Una sola fuente de temas alimenta React, Ant Design, shadcn/ui, Tailwind v4 y CSS puro.

```
packages/core    @facet/core   temas (datos) → facet.css, tema Ant Design, variables shadcn, @theme Tailwind
packages/react   @facet/react  14 módulos de componentes sobre clases fx-*
packages/cli     facet-ui      `facet init` / `facet add` (copia el código a tu repo, estilo shadcn)
apps/site        landing, componentes (18 demos en vivo), plantillas (3 × 9 temas), temas, frameworks, docs
```

## Uso

```bash
npm install
npm run dev        # genera CSS + registro y abre http://localhost:5180
npm test           # contraste AA de los 9 temas + CLI
npm run build      # build de producción del sitio
node packages/cli/bin/facet.mjs init --theme obsidian   # en un proyecto destino
```

## Estado honesto

| Hecho y verificado | Pendiente |
|---|---|
| 9 temas, contraste AA automatizado (11 pruebas) | Publicar en npm (la CLI hoy corre desde el monorepo) |
| 14 módulos React, 18 demos con código | Envoltorios Vue/Svelte/Angular (las clases CSS ya sirven) |
| 3 plantillas completas, responsivas por contenedor | Demo en vivo de shadcn/Tailwind (solo se genera el CSS) |
| Ant Design real tematizado en `#/frameworks` | Auditoría manual con lector de pantalla |
| CLI `init/add/list/theme/export` con pruebas | Code-splitting del bundle (1.1 MB por antd) |

Los datos de las demos son de ejemplo y están rotulados así.

## Crear un tema

Añade un objeto a `packages/core/src/themes.ts` y ejecuta `npm run build:core && npm test`.
