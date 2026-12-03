# 0001 — Arquitectura multi-framework

**Decisión:** los temas son datos (`themes.ts`); de ahí se generan todos los destinos. Los componentes son CSS puro (`fx-*`) con variables `--fx-*`; React es una capa fina encima.

**Por qué:** un solo origen evita que Ant Design, shadcn y el CSS diverjan. CSS puro (sin CSS-in-JS) funciona en cualquier framework y no cuesta runtime.

**Temas por atributo, no por `:root`:** `[data-fx-theme]` aplica a cualquier contenedor, así una página muestra varios temas a la vez (galería, miniaturas) sin iframes.

**Responsive por container query:** las plantillas responden al ancho de su contenedor, lo que permite el selector Escritorio/Tablet/Móvil dentro de la página.

**Instalación estilo shadcn:** `facet add` copia el código fuente; `registry.json` se genera desde `packages/react/src`, sin mantenerlo a mano.

**Límites conocidos:** sin envoltorios Vue/Svelte/Angular; sin publicar en npm; `@facet/core` exporta `.ts` (publicar requiere paso de build); tooltips CSS sin `aria-describedby`.
