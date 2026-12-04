# Facet

Temas, componentes y plantillas de aplicación que comparten una sola definición de tema, para React, Ant Design, shadcn/ui, Tailwind v4 o CSS puro. Cambiar el atributo `data-fx-theme` de un contenedor cambia colores, radios, bordes, tipografía, densidad y movimiento de todo lo que hay dentro.

![Portada del sitio de Facet](docs/img/hero.png)

## Uso

```html
<div data-fx-theme="obsidian">…</div>
```

Los temas viven como datos en [`packages/core/src/themes.ts`](packages/core/src/themes.ts). De ahí se generan el CSS, el tema de Ant Design, las variables de shadcn/ui y el bloque `@theme` de Tailwind v4. Los componentes son clases `fx-*` en CSS puro, así que sirven en cualquier framework; la capa de React es una envoltura fina encima.

Nueve temas: Aurora, Obsidian, Paper, Tonal, Liquid Glass, Mesh, Ledger, Emerald y Nord Soft. Un test comprueba el contraste AA de cada uno.

<details>
<summary>Los nueve temas</summary>

![Los nueve temas](docs/img/temas.png)

</details>

## Desarrollo

```bash
npm install
npm run dev     # http://localhost:5180
npm test
npm run build
```

CLI (`init`, `add`, `list`, `theme`, `export`):

```bash
node packages/cli/bin/facet.mjs init --theme obsidian
node packages/cli/bin/facet.mjs add button card stat table
```

## Estructura

```
packages/core    temas y generación de CSS
packages/react   componentes React
packages/cli     init, add, list, theme, export
apps/site        sitio con las demos, 15 plantillas (5 tipos × 3 variantes) y documentación
```

Para crear un tema, añade un objeto a `themes.ts` y ejecuta `npm run build:core && npm test`.

## Licencia

[PolyForm Noncommercial 1.0.0](LICENSE). El uso comercial requiere una licencia aparte; escríbeme abriendo un issue.
