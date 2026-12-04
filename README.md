# Facet

Temas, componentes React y plantillas de aplicación que comparten una sola definición de tema. Cambiar el atributo `data-fx-theme` de un contenedor cambia colores, radios, bordes, tipografía, densidad y movimiento de todo lo que hay dentro.

![Portada del sitio de Facet](docs/img/hero.png)

## Uso

```html
<div data-fx-theme="obsidian">…</div>
```

Los temas viven como datos en [`packages/core/src/themes.ts`](packages/core/src/themes.ts). De ahí se generan el CSS, el tema de Ant Design, las variables de shadcn/ui y el bloque `@theme` de Tailwind v4. Los componentes son clases `fx-*` en CSS puro; los de React son una capa fina encima.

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

La CLI aún no está en npm. Desde este repo:

```bash
node packages/cli/bin/facet.mjs init --theme obsidian
node packages/cli/bin/facet.mjs add button card stat table
```

## Estructura

```
packages/core    temas y generación de CSS
packages/react   componentes
packages/cli     init, add, list, theme, export
apps/site        sitio con las demos, 15 plantillas (5 tipos × 3 variantes) y documentación
```

Para crear un tema, añade un objeto a `themes.ts` y ejecuta `npm run build:core && npm test`.

## Pendiente

- Publicar la CLI en npm.
- Envoltorios para Vue, Svelte y Angular (las clases CSS ya funcionan).
- Demo en vivo de shadcn/ui y Tailwind; hoy solo se genera el CSS.
- Auditoría manual con lector de pantalla.
- Dividir el bundle del sitio (1,1 MB por Ant Design).

Los datos de las demos son de ejemplo.

## Licencia

[PolyForm Noncommercial 1.0.0](LICENSE). El uso comercial requiere una licencia aparte; escríbeme abriendo un issue.
