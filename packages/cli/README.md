# facetui

CLI de [Facet](https://github.com/ZahidHM/facet): copia en tu proyecto los temas y componentes, como shadcn/ui. El código pasa a ser tuyo; no hay runtime de estilos, el tema es CSS.

![Facet](https://raw.githubusercontent.com/ZahidHM/facet/main/docs/img/hero.png)

## Uso

```bash
npx @zahidhm/facetui init --theme obsidian
npx @zahidhm/facetui add button card stat table
```

`init` crea `facet.json` y `src/facet/facet.css` con los nueve temas. Después activa uno con un atributo:

```html
<div class="fx-root" data-fx-theme="obsidian">…</div>
```

## Comandos

| Comando | Qué hace |
| --- | --- |
| `init [--for "descripción"] [--theme id] [--dir ruta] [--react] [--no-install]` | Elige el tema según el uso, copia el CSS, `fonts.css` (e instala las fuentes) y crea `FACET.md` (instrucciones para la IA) |
| `suggest "descripción"` | Propone tema, tipografía y estructura para tu producto |
| `check [carpeta] [--strict] [--json]` | Detecta señales de diseño genérico (degradados morados, cursivas de adorno, relleno…); sale con 1 si hay errores |
| `add <componentes…>` / `add all` | Copia componentes y sus dependencias |
| `list` | Lista componentes y temas |
| `theme <id>` | Cambia el tema por defecto |
| `export antd <tema>` | Tema de Ant Design |
| `export shadcn <tema>` | Variables `:root` de shadcn/ui |
| `export tailwind` | Bloque `@theme` de Tailwind v4 |

Los componentes son clases `fx-*` en CSS puro, así que funcionan en cualquier framework. Los de React son una envoltura fina encima.

## Temas

Aurora, Obsidian, Paper, Tonal, Liquid Glass, Mesh, Ledger, Emerald y Nord Soft.

## Licencia

[PolyForm Noncommercial 1.0.0](LICENSE). El uso comercial requiere una licencia aparte.
