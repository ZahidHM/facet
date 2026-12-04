<h1 align="center">Facet</h1>

<p align="center"><b>Cambia de tema, no de código.</b><br>
Componentes, plantillas de aplicación y nueve temas que cambian la forma, la tipografía, la densidad y el movimiento de toda la interfaz con un solo atributo HTML.</p>

<p align="center"><img src="docs/img/hero.png" alt="Portada de Facet con la plantilla Atlas en versión web y móvil" width="900"></p>

## Qué es

Una sola fuente de temas alimenta **React, Ant Design, shadcn/ui, Tailwind v4 y CSS puro**. No hay runtime de estilos: el tema es CSS y el código se copia a tu repositorio, como en shadcn.

```html
<div data-fx-theme="obsidian"> … </div>   <!-- cambia a "paper", "aurora", "emerald"… -->
```

<table>
  <tr>
    <td><img src="docs/img/atlas-paper.png" alt="Atlas en Paper"></td>
    <td><img src="docs/img/atlas-obsidian.png" alt="Atlas en Obsidian"></td>
  </tr>
  <tr>
    <td><img src="docs/img/atlas-aurora.png" alt="Atlas en Aurora"></td>
    <td><img src="docs/img/atlas-emerald.png" alt="Atlas en Emerald"></td>
  </tr>
</table>
<p align="center"><sub>La misma pantalla, cuatro de los nueve temas: Paper, Obsidian, Aurora y Emerald.</sub></p>

## Incluye

- **9 temas**: Aurora, Obsidian, Paper, Tonal, Liquid Glass, Mesh, Ledger, Emerald y Nord Soft. Contraste AA verificado con pruebas automáticas.
- **Componentes**: 17 módulos React sobre clases `fx-*`, con 26 demos en vivo y su código.
- **Plantillas**: 5 tipos (panel, tienda, proyectos, mensajes y sitio) en 3 variantes cada una, para web y móvil.
- **CLI** (`facet init`, `add`, `list`, `theme`, `export`) para instalar temas y componentes, y exportar a Ant Design, shadcn y Tailwind.

<p align="center">
  <img src="docs/img/movil-paper.png" alt="Atlas móvil en Paper" width="220">
  <img src="docs/img/movil-obsidian.png" alt="Atlas móvil en Obsidian" width="220">
  <img src="docs/img/movil-aurora.png" alt="Atlas móvil en Aurora" width="220">
</p>

<p align="center"><img src="docs/img/componentes.png" alt="Página de componentes con demos en vivo" width="900"></p>

<details>
<summary><b>Los nueve temas, uno debajo de otro</b></summary>
<br>
<img src="docs/img/temas.png" alt="Los nueve temas de Facet">
</details>

## Inicio rápido

```bash
npm install
npm run dev        # genera CSS y registro, abre http://localhost:5180
npm test           # contraste AA de los 9 temas, CLI y pagos (17 pruebas)
npm run build      # build de producción del sitio
```

Instalar en otro proyecto, desde este monorepo:

```bash
node packages/cli/bin/facet.mjs init --theme obsidian
node packages/cli/bin/facet.mjs add button card stat table
```

## Estructura

```
packages/core    @facet/core   temas (datos) → facet.css, tema Ant Design, variables shadcn, @theme Tailwind
packages/react   @facet/react  componentes sobre clases fx-*
packages/cli     facet-ui      init / add / list / theme / export
apps/site        landing, componentes, plantillas, temas, frameworks y documentación
```

## Crear un tema

Añade un objeto a [`packages/core/src/themes.ts`](packages/core/src/themes.ts) y ejecuta `npm run build:core && npm test`. Se generan solos el CSS, el tema de Ant Design, las variables de shadcn y el bloque de Tailwind.

## Estado

| Hecho y verificado | Pendiente |
|---|---|
| 9 temas con contraste AA automatizado | Publicar en npm (la CLI hoy corre desde el monorepo) |
| Componentes React con demos y código | Envoltorios Vue, Svelte y Angular (las clases CSS ya sirven) |
| 15 plantillas responsivas, web y móvil | Demo en vivo de shadcn y Tailwind (solo se genera el CSS) |
| Ant Design real tematizado | Auditoría manual con lector de pantalla |
| CLI con pruebas | Code-splitting del bundle (1,1 MB por antd) |

Los datos de las demos son de ejemplo y están rotulados así.

## Licencia

[PolyForm Noncommercial 1.0.0](LICENSE). Puedes ver, probar, estudiar y usar Facet en proyectos personales, de aprendizaje, investigación o sin fines de lucro. **El uso comercial requiere una licencia aparte**: abre un issue en este repositorio para pedirla.
