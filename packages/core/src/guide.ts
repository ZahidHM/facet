import { themes, defaultTheme } from "./themes.ts";
import { profiles } from "./profiles.ts";

/** Instrucciones para que una IA construya con Facet sin caer en lo genérico. Fuente única: la landing, FACET.md (CLI) y la documentación salen de aquí. */
export function aiGuide(theme: string = defaultTheme): string {
  const recipes = profiles.map((p) => `### ${p.kind} → tema ${p.theme}
- Tipografía: ${p.type}
- Estructura: ${p.structure}
- Evita: ${p.avoid}`).join("\n");
  const table = themes.map((t) => `- ${t.id} (${t.scheme === "dark" ? "oscuro" : "claro"}): ${t.tagline.replace(/\.$/, "")}. Display: ${t.font.display.split(",")[0].replace(/"| Variable/g, "")}.`).join("\n");
  return `# Construye con Facet y con identidad propia

Facet es el sistema (tokens --fx-*, clases fx-*, 9 temas). La identidad la pones tú. Lee esto entero antes de escribir UI y vuelve a la sección 10 antes de entregar.

## 1. Proceso (en este orden)
1. Brief en 4 líneas: quién lo usa, dónde y con qué luz/dispositivo, qué quiere terminar, y qué nombre y voz tiene el producto.
2. Dirección en una frase: el mundo visual, una cosa memorable y qué NO será. Sale del contexto de uso, no de la categoría ("fintech = azul y degradado").
3. Escribe EL MOTIVO OBVIO: la imagen, la metáfora y la tipografía que cualquier IA con este brief haría primero (en un laboratorio, la placa de pocillos sobre papel milimetrado; en una cafetería, el grano de café…). Queda descartado: busca el segundo o tercer mundo visual (instrumento, método, luz, tiempo, oficio, material).
4. Elige la base desde esa dirección: tema (secciones 2 y 11; npx @zahidhm/facetui suggest "…" solo propone, no decide) y tipografía propia con especímenes (sección 6). El tema es una base de tokens: cambia fuentes, radios, densidad, colores y acento con intención. Si acabas en el tema que sale por defecto, explica por qué en una línea.
5. Construye la tarea principal de punta a punta antes de decorar.
6. Verifica con capturas a 390 y 1280 px (sección 10).

## 2. Temas disponibles (activo: ${theme})
${table}
Ninguno es "el correcto" ni el valor por defecto de nada: no te ates a obsidian, a paper ni a ningún otro. Elige el más óptimo para el uso y la luz del producto, o parte de uno y reescribe lo que haga falta (colores, fuentes, radios, densidad, acento): los tokens están para tocarse. No mezcles dos temas en una pantalla.

## 3. Cómo usar Facet según el stack
- Cualquier framework: importa facet.css y envuelve la app con class="fx-root" data-fx-theme="${theme}". Las clases fx-* funcionan igual en HTML, Vue, Svelte, Astro o Angular.
- React: npx @zahidhm/facetui add button card input (copia los componentes tipados; "init --react" añade el helper cx).
- Tailwind v4: npx @zahidhm/facetui export tailwind. shadcn/ui: export shadcn <tema>. Ant Design: export antd <tema>.
- Fuentes: "init" crea fonts.css con las del tema y las instala si hay package.json; impórtalo junto a facet.css. Si cambias de tipografía, instala la tuya (@fontsource-variable/<nombre>).
- Clases útiles: fx-btn (+ --primary --soft --outline --ghost --danger --sm --lg --block), fx-input, fx-field, fx-select, fx-check, fx-switch, fx-textarea, fx-card (+ __body __title), fx-modal, fx-table (dentro de fx-table-wrap, con data-label en cada td), fx-tabs--line/--pill/--segmented, fx-badge, fx-alert, fx-toast, fx-progress, fx-skel (carga). Ojo: fx-num NO es una clase de cifras: es el campo numérico (NumberField) y, dentro de fx-table, solo alinea a la derecha. Para una cifra grande o suelta crea tu propia clase con font-variant-numeric: tabular-nums.
- Tokens de superficie: --fx-bg (página), --fx-surface (panel), --fx-elevated (por encima), --fx-card, --fx-field; usa esos para alternar bloques en vez de colores sueltos. El navegador trae body { margin: 8px }: ponlo a 0.
- Tokens: --fx-bg --fx-fg --fx-muted --fx-line --fx-accent --fx-card --fx-field --fx-ok --fx-warn --fx-bad, --fx-r-card --fx-r-ctl, --fx-ctl-h --fx-pad, --fx-font-display --fx-font-sans --fx-font-mono. Lee los tokens (var(--fx-…)) en tu CSS en vez de escribir colores sueltos.
- El catálogo trae pantallas de pagos y dashboards. Si tu producto es otra cosa (lectura, reservas, cuentas, mapas), usa solo los primitivos (botón, campo, modal, tabla) y diseña el resto tú.

## 4. La tarea manda sobre el estilo
- Donde el usuario actúa (elegir hora, asignar, pagar, pegar texto, confirmar) es la zona MÁS clara y cómoda: objetivos de 44 px, estado visible (elegido, ocupado, deshabilitado, error, vacío, cargando), teclado y foco. Estilízala con el resto, nunca a costa de entenderla.
- Un selector de fecha/hora o de asignación se lee de un vistazo: etiquetas con texto, estado con texto además de color, y siempre se ve qué está elegido y cuánto cuesta o suma.
- El flujo termina de verdad: confirmación, resumen copiable/enviable y el paso final real (pagar, reservar, exportar, compartir). Rescata lo útil de verdad ("mandar al chat", "pagar esta cuenta", "copiar resumen") y ponlo a la vista.
- Datos reales y consistentes (importes que cuadran, fechas plausibles, nombres de gente). Nada de Lorem ni "Usuario 1".

## 5. Formas, personas e iconos
- Una forma geométrica (círculo, triángulo, rombo…) solo si codifica un dato que el usuario necesita. Como adorno o repetida en cada fila es ruido: en cuentas, horarios y tablas, quítalas.
- A las personas se las identifica por NOMBRE visible primero (o iniciales + nombre) y un color de apoyo; nunca por una figura o una letra sola (A/B/C/D). Si no cabe el nombre, abrévialo, no lo sustituyas por un símbolo.
- Iconos: una sola familia con un trazo y un peso. Mejor si los dibujas tú en SVG sobre una misma rejilla (24 px, trazo 1.5–2) con la geometría del mundo del producto que una librería genérica. Nunca mezcles familias ni uses emojis ni puntos de estado decorativos.
- Una metáfora visual (papel, plano, partitura) ayuda si explica la tarea; si no, es disfraz. Úsala en la estructura (márgenes, líneas, jerarquía) antes que en adornos.
- Imagen propia, hecha por ti. Una landing sin una imagen que solo pueda ser de ESE producto es una plantilla. Crea al menos una ilustración o imagen firma con oficio, sin fotos ni CDN: SVG con varios planos (fondo, cuerpo, detalle), pocos grosores de trazo, construcción sobre una rejilla, detalles pequeños y deliberados (marcas de medida, rótulos, sombras duras de un solo color), todo coloreado con var(--fx-…) o con tu paleta en variables. Si el producto es visual, añade imágenes procedurales con semilla fija (retículas, trazas de datos reales, texturas con feTurbulence, tramados, formas generativas) y no repitas la misma.
- Vocabulario de formas: elige 3–4 formas propias y un ángulo o curva recurrente y úsalos en botones, recortes (clip-path, mask), divisores de sección y marcos, para que una sección no acabe siempre en una recta horizontal. Cuántas y cuáles lo decides tú según el mundo del producto; lo importante es que se repitan con criterio.
- Escala: al menos un elemento ilustrado grande que se salga del marco o lo recorte el borde de la sección, y detalles pequeños. Una ilustración pequeña, centrada y flotante es de plantilla. A 390 px recomponla, no solo la encojas.
- Una forma, un icono o una textura sin función ni intención es ruido: si no sabes qué dice del producto, quítala.

## 6. Tipografía con identidad
- Las fuentes que trae el tema son un punto de partida, NO la respuesta. Lo habitual es que no sean la mejor elección para tu producto; si dejas las del tema, justifícalo por escrito con una razón concreta.
- Familias muy gastadas, no las uses como principal sin una razón de peso: Inter, Roboto, Open Sans, DM Sans, Space Grotesk, Poppins, Montserrat, Playfair Display, Source Serif 4, IBM Plex Sans/Serif, JetBrains Mono, Fraunces con ajustes por defecto, Bricolage Grotesque en 700.
- Proceso (antes de maquetar): (1) describe la voz del producto con 3 adjetivos tipográficos ("seca, de laboratorio, con calor"); (2) preselecciona 4–6 familias candidatas de @fontsource / @fontsource-variable con carácter; (3) monta una página de especímenes con el titular real, un párrafo real, cifras y "ñ ¿ ¡ á é í ó ú" en cada candidata, y mírala en captura; (4) elige UNA pareja (display + texto; mono solo si hay datos) o UNA familia con ejes; (5) anota en una línea por qué.
- La identidad tipográfica se nota en el titular: forma de las letras, contraste, ancho, ritmo; no solo en el peso. Explora display con ejes (ancho, óptico), grotescas con rarezas, mono con carácter, serifs de rótulo o de transición y combinaciones poco obvias (grotesca ancha + sans de texto, mono para rótulos).
- Lectura larga (libros, ensayos, notas): una serif pensada para leer (Literata, Newsreader u otra con carácter) a 17–20 px, interlineado 1.6–1.75, 60–72 caracteres por línea; titulares con pesos moderados. Una serif de display expresiva no es para texto.
- Cursiva: no la uses como recurso de estilo; para énfasis usa peso o tamaño. Solo cuando el contenido la pide, con una fuente que tenga cursiva REAL: si solo cargas el romano el navegador inventa una oblicua falsa.
- Display: títulos de sección máx. 6rem (un titular de cartel en el héroe puede llegar a 10rem o 20vw si es una o dos palabras), tracking no menor a -0.04em. Cifras con tabular-nums. Mayúsculas solo en etiquetas muy cortas.
- No repitas la familia principal de otra landing que ya hayas hecho (en este repo o en esta conversación): si ya usaste una grotesca ancha, la siguiente busca otro carácter (serif de rótulo, mono, condensada…). Las familias que aparecen en esta guía son ejemplos, no una lista cerrada.
- Debe cubrir español completo y cifras tabulares; instala solo los pesos que uses (@fontsource-variable/<nombre>). Máximo dos familias más una mono.
- Prueba con el texto real, a 390 y 1280 px, mirando cómo rompen las líneas (text-wrap: balance en titulares).

## 7. Color, forma y composición
- Neutros con un matiz (no grises puros) y UN acento que signifique algo (acción, estado). Evita morado/azul por defecto. Elige claro u oscuro por la escena de uso (calle de día, mesa de noche), no por categoría.
- Contraste: texto ≥ 4.5:1, texto grande ≥ 3:1; el color nunca es la única señal.
- Composición con jerarquía y asimetría: una cosa grande, el resto subordinado. Más espacio arriba de un título que debajo. Sin rejillas de tarjetas iguales ni tarjetas dentro de tarjetas; separa con espacio, líneas o fondo.
- Sombras con desplazamiento y desenfoque suaves, o ninguna. Sin glow, sin glass decorativo, sin degradado en texto, sin bordes de color gruesos a un lado.
- Movimiento: un solo momento bien hecho (entrada o cambio de estado importante), ease exponencial de salida, y respeta prefers-reduced-motion.

## 8. Contenido y copy
- Usa la voz del producto, en el idioma del usuario, con verbos concretos en los botones ("Reservar Pilar", no "Enviar").
- Errores: qué pasó y cómo recuperarse. Vacíos: invitan a la primera acción. Carga: esqueleto, no spinner eterno.
- Sin eslóganes vacíos ("Potencia tu flujo de trabajo") ni etiquetas en mayúsculas encima de cada título; sin números de sección 01/02/03 salvo que la secuencia importe.

## 9. Accesibilidad y responsive
- HTML semántico (button, label, table, dialog), foco visible, orden de tabulación lógico, aria solo donde haga falta.
- Móvil primero: se usa de pie, con una mano. Objetivos ≥ 44 px, sin hover como único camino, tablas que se apilan con data-label.
- Tema los restos del navegador: ::selection, caret, scrollbars, accent-color, outline de foco.

## 10. Antes de entregar
Captura a 390 y 1280 px y responde:
- ¿En 3 segundos se entiende qué hago aquí y cuál es el siguiente paso?
- ¿Puedo identificar a cada persona o elemento sin adivinar?
- ¿La tipografía encaja con lo que se lee y no hay cursivas falsas?
- ¿Cada forma, adorno o color informa algo? Si no, quítalo.
- Formularios: pasa siempre \`error={mensaje o undefined}\` a Field para que reserve la línea de error; así validar no desplaza el input ni el resto del layout.
- ¿Funciona con teclado, hay estados vacíos y de error, no hay desbordes, y la consola está limpia?
Corrige todo en un solo lote y confirma con una ronda más; no pulas sin fin.

Chequeo automático (obligatorio antes de dar por terminado): npx @zahidhm/facetui check
Busca degradados morados, texto con degradado, cursivas de adorno, etiquetas en mayúsculas repetidas, números de sección, emojis como iconos, brillos, sombras duras, bordes laterales gruesos, texto de relleno, tipografía por defecto, fuentes sin instalar, falta de foco visible y de prefers-reduced-motion. Corrige los errores y justifica en una línea cada aviso que decidas conservar. Si no pasas el chequeo, no está terminado.

## 11. Recetas por tipo de producto
Tema inicial sugerido; npx @zahidhm/facetui suggest "descripción" lo propone según tu producto.
${recipes}

## 12. Antes y después
- Hero. Antes: etiqueta en mayúsculas + título + subtítulo + dos botones + fila de tres métricas sobre degradado morado. Después: un titular concreto del producto, una frase con un dato real y UNA acción; el resto de la página demuestra con contenido real (un plano, un fragmento, una cuenta de ejemplo).
- Catálogo. Antes: rejilla de seis tarjetas iguales con icono + título + texto. Después: una lista editorial con una pieza grande y las demás subordinadas, o una tabla con acciones por fila.
- Personas en una cuenta. Antes: un círculo, un triángulo y un rombo de colores con A/B/C. Después: "Ximena", "Rodrigo", con un color de apoyo y su total junto al nombre.
- Lectura. Antes: titular enorme en serif de display con cursiva inventada sobre fondo crema. Después: serif de lectura a 18 px, titular de 2–3 rem en peso 600, énfasis con peso y sin cursiva.
- Selector de reserva. Antes: cuadrícula decorativa con hover como único aviso. Después: lista de horas con estado en texto (libre, ocupada, elegida), total visible y botón "Reservar Pilar · 2 h · 40 €".
- Estado. Antes: punto de color junto al texto. Después: la palabra del estado ("Pagada", "Pendiente") con el color como refuerzo.

## 13. Componentes con movimiento: texto, efectos y fondos
Instálalos con \`npx @zahidhm/facetui add text effects bg-aurora\` (cada fondo es su propio archivo; los de WebGL traen \`shader\`). Úsalos donde sumen (criterio abajo), no pongas diez. Son React, dependen solo de los tokens --fx-* (cambian con el tema) y respetan prefers-reduced-motion.

### Criterio, no cuotas
Una landing se demuestra con lo que dice de SU producto, no con cuántos efectos lleva. No hay mínimos obligatorios de fondos, efectos de texto o de interacción: cada pieza debe poder responder "qué dice esto de este producto". Si no responde, no va. Los avisos sin-fondo, sin-efectos y sin-texto-animado del check son informativos.
- Los fondos animados SÍ se recomiendan y dan vida cuando se adaptan: usa los colores del producto (no los del shader por defecto), una franja concreta, intensidad que deje el texto a 4.5:1. Pruébalo; consérvalo si suma, quítalo si es decoración.
- Tienes libertad para crear fondos nuevos (canvas 2D, WebGL, SVG animado, CSS) cuando los del kit no encajan con el mundo del producto: es mejor un fondo propio bien hecho que uno del kit puesto por cumplir. "Bien hecho" significa: usa la paleta del producto, pausa fuera de pantalla, respeta prefers-reduced-motion, en táctil se simplifica y no baja de 60 fps en un portátil normal.
- Interacción con el puntero (luz, estela, deformación): sigue al puntero con interpolación (lerp con requestAnimationFrame, factor 0.08–0.15) y nunca asignes la posición directa en cada evento; sin esa suavidad se ve a tirones. La respuesta debe notarse: la luz o el cambio debe subir claramente de intensidad cerca del puntero (el doble de brillo local, no un 5 %) y decaer sin cortes al salir. Calcula con delta de tiempo para que vaya igual a 60 y a 144 Hz.
- Fondos del kit: UN fondo principal animado por franja (los de shader/canvas son costosos) y, si quieres riqueza, una segunda capa BARATA encima (DotGrid, RetroGrid, una rejilla o ruido en CSS, con la clase fx-bg-dim) o un degradado con fx-bg-fade. Dos shaders solapados: no. Varias franjas con fondos DISTINTOS sí (el de cada franja se pausa al salir de pantalla). Nunca detrás de formularios, tablas ni texto largo: ahí va un velo o el color del tema.
- Ningún efecto de texto sobre párrafos de lectura larga; ningún efecto de cursor en móvil como único camino.
- MaskedHeading deja el título gris en reposo (usa degradado): sobrescríbelo con color sólido de --fx-fg o no lo uses. Los revelados por scroll (ScrollFloat, ScrollReveal) pueden dejar el texto a medias; comprueba que se lee entero.
- Que el efecto refuerce el mensaje: SplitText en un titular concreto, no en todos los títulos. Reparte, no repitas.

### Fondos y animaciones: comprueba que funcionan, no que existen
Un fondo o una animación que da tirones, no reacciona o salta al repetirse es peor que ninguno. Antes de entregar, para CADA fondo y animación propios (y los del kit que hayas configurado):
1. Reacción al puntero: en una captura con el puntero quieto lejos y otra con el puntero encima (page.mouse.move en Playwright), el cambio de luz o forma debe ser claramente visible (compara las dos imágenes). Si apenas se nota, sube la intensidad o el radio.
2. Fluidez: mide los fotogramas con requestAnimationFrame durante 2 s moviendo el puntero (page.evaluate: guarda performance.now() en cada frame y calcula el percentil 95 de la diferencia). Debe quedar por debajo de ~24 ms. Si no, baja resolución o capas, usa transform/opacity en vez de repintar, y no actualices estado de React en cada pointermove (escribe en variables CSS o en un ref).
3. Bucles sin salto: en animaciones CSS de stroke-dashoffset, el desplazamiento final debe ser EXACTAMENTE el periodo del patrón (guion + hueco); si cambias el dasharray de un trazo, cambia también su periodo, o al reiniciar el bucle salta. En animateMotion o keyframes, el objeto no debe aparecer ni desaparecer de golpe: entra y sale con opacidad o escala, y con rotate=\"0\" salvo que el trazado sea muy suave (rotate=\"auto\" gira de golpe en las curvas).
4. Dónde se pausa: fuera de pantalla, con prefers-reduced-motion y en táctil (versión estática o simplificada).
5. Mira la animación unos segundos reales (varios ciclos), no solo una captura: los saltos aparecen al reiniciar el ciclo.
En NOTAS.md deja escrito qué mediste y qué no pudiste medir.

### Qué componente para qué intención
- Titular que entra: SplitText (por palabras si el titular es largo), MaskedHeading (revelado con máscara, editorial), ScrollFloat (el titular sube al hacer scroll).
- Palabra que cambia dentro de una frase fija: RotatingText ("Hecho para [cocinas|talleres|estudios]"); las palabras son los clientes o usos reales del producto.
- Párrafo de manifiesto que se lee al hacer scroll: ScrollReveal.
- Varias tarjetas con sentido de colección: Stack (pila que se descarta), BounceCards (abanico que rebota), CardSwap (3D que rota solo), Carousel (deslizable con puntos). Pasos de un proceso real (alta, compra): Stepper.
- Navegación con carácter: PillNav (secciones de una página), GooeyNav (marca juguetona), FlowingMenu (índice de proyectos o servicios en filas enormes), StaggeredMenu (menú de pantalla completa en móvil), Dock (atajos de una herramienta o app).
- Carga: Loader (10 formas; elige una y úsala en todo el sitio), PageLoader (splash inicial: ocúltalo en cuanto cargue; nunca más de ~1 s), Skeleton para contenido que llega por red.
- StaggeredMenu con \`fixed\` no puede ir dentro de un elemento con backdrop-filter, transform o filter (el fixed se ancla a ese elemento y rompe el header): colócalo fuera del header.
- Datos con presencia: ParticleChart para una serie temporal protagonista; AreaChart/BarChart para el resto.
- Escribir o teclear: TypingText solo si el producto es un terminal, chat o asistente; DecryptedText y ScrambledText solo si el tema es técnico, seguridad o criptografía.
- Cinta continua de prueba social o categorías: TextLoop con contenido real (nombres de clientes, oficios), nunca palabras de relleno; CurvedLoop para un gesto de marca puntual.
- Cifra que cuenta: Counter con datos reales; SplitFlap si el mundo es transporte, horarios o lonjas.
- Énfasis dentro de un texto: ShinyText para UNA etiqueta de novedad, TrueFocus para repasar 3 o 4 conceptos clave. GradientText está prohibido (lo marca el check).
- Rótulos retro/técnicos: TechText, AsciiText, DepthText, FuzzyText, GlitchText solo si el concepto visual es retro, terminal, arcade o glitch; en un producto sereno desentonan.
- Tarjetas: SpotlightCard o TiltCard en una rejilla de 3 elementos con contenido distinto; GlareHover o BorderGlow para UNA tarjeta destacada (el plan recomendado). StarBorder solo en la llamada principal.
- Interacción: Magnet en el botón principal; ClickSpark si el producto celebra algo (compra, hito); MagnetLines como ilustración abstracta de un héroe técnico.

### Fondo según el mundo, no según la categoría
- Editorial / calma (paper, tonal, nord): Grainient, Silk, SoftAurora o DotGrid a baja intensidad en una franja (cierre, cita, club); nunca neón.
- Oscuro técnico (obsidian, emerald): DotGrid, Particles, Lightning, LetterGlitch o MatrixRain solo si el producto es de código/datos; Threads, DarkVeil o LightRays para algo más sereno.
- Atmósfera premium (aurora, mesh, liquid): Aurora, SoftAurora, Iridescence, LiquidChrome, Orb, Prism, Plasma. Elige uno y úsalo a baja intensidad; que el titular siga leyéndose con contraste 4.5:1 (pon una capa de color del tema detrás del texto si hace falta).
- Retro / velocidad / juego: RetroGrid, Hyperspeed, Galaxy, PixelSnow.
- Lúdico o físico: Ballpit solo para productos de juego o de comunidad.
- Los fondos de shader son oscuros por defecto: en un tema claro se adaptan solos, pero revisa el contraste del texto encima en 390 y 1280 px.

### La cabecera tampoco es siempre la misma
Logo a la izquierda, 4 enlaces al centro y botón a la derecha es la firma del sitio genérico. Elige el patrón por el mundo del producto y no repitas el de otra landing:
- ScrollHeader (con \`island\`): cabecera que se esconde al bajar y vuelve al subir, o una barra flotante con el radio del tema (no la conviertas en píldora: respeta --fx-r-card); para sitios largos.
- CardNav: barra mínima (logo + botón) que despliega tarjetas por grupo de enlaces; catálogos o servicios con varias áreas.
- SectionRail + ScrollProgress: sin cabecera superior; raíl lateral de puntos y barra de lectura; ideal para página de una sola columna, cronologías y documentos.
- PillNav / GooeyNav centrada y sola en una píldora flotante; FlowingMenu o StaggeredMenu como índice de pantalla completa.
- Mástil editorial (HTML): nombre en grande, fecha o edición y una línea fina; sin botón. Cinta de estado (HTML): una franja con horario, estado «abierto/cerrado» y teléfono.
- Cabecera de documento/ticket: el título del documento arriba, los enlaces como pestañas de carpeta o numeración (01, 02, 03) en la propia hoja.
Un solo patrón por página; en móvil siempre colapsa a un botón o a un solo enlace de acción.

### Props y comportamiento (para no leer el código)
- SplitText({ text, by: "chars"|"words", stagger, as }) y ScrollFloat/ScrollReveal/MaskedHeading({ children: string }): se activan al entrar en vista; en una captura de página completa haz scroll antes o verás el texto a medias. Titulares de más de ~6 palabras: by="words".
- RotatingText({ words, interval }), TextLoop({ children, speed, sep, repeat }), TrueFocus({ text }), Counter({ value, prefix, suffix, locale }) (cuenta al entrar en vista; muestra 0 antes; con tipografía display revisa el signo menos).
- Fondos: <Aurora/>, <Silk/>, <Threads/> etc. son absolutos y llenan su contenedor (que debe ser position: relative). Aceptan props de color e intensidad (color, brightness, amplitude, speed…): en temas oscuros casi negros los valores por defecto pueden verse muy tenues; sube brightness o pasa colores del tema leídos con getComputedStyle(...).getPropertyValue("--fx-accent"). Revisa en captura que el fondo se vea.
- SpotlightCard, TiltCard, GlareHover, StarBorder y BorderGlow traen su PROPIO marco: no pongas dentro otra tarjeta con borde (tarjeta dentro de tarjeta). Pásales contenido sin fondo, o usa un solo efecto por pieza.
- Magnet envuelve un botón y lo atrae al puntero; en táctil no hace nada, así que el botón debe verse completo sin él.
- Charts (AreaChart, BarChart…) son simples: sin umbral ni unidades. Rotula tú los ejes, las unidades y el valor actual alrededor, o dibuja la serie con HTML/SVG si necesitas un umbral. Stat es una tarjeta de métrica: úsala poco.

### Dónde y cómo sobrescribir el tema
- En tu CSS, con un selector de al menos la misma fuerza: \`.fx-root[data-fx-theme="obsidian"] { --fx-accent: #f5a524; --fx-r-card: 6px; --fx-fs: 17px; }\`. Los temas fijan el cuerpo en 14–15 px: para lectura define \`font-size: 18px; line-height: 1.65\` en tu contenedor de texto largo y no cambies el token global.
- fx-btn no envuelve el texto: en 390 px un rótulo largo desborda; acórtalo ("Apartar Pedro Páramo", no la frase entera) o dale max-width: 100% y white-space: normal en tu CSS.
- Las reglas base de Facet (h1, h2, p con margin 0) tienen especificidad mínima: una sola clase tuya las gana. Si dos textos se pegan, revisa que tu clase defina margin.
- Fuentes: si usas <cite>, <em> o <i> añade \`cite, em, i { font-style: normal }\` salvo que cargues el archivo -italic real; check lo avisa.
- Bloques a sangre con otro matiz: derívalos del tema, no con hex sueltos: \`background: color-mix(in oklab, var(--fx-accent) 10%, var(--fx-bg))\`.
- Estado vs acento: en algunos temas (emerald) --fx-ok y --fx-accent son el mismo verde. Marca los estados con palabra más un color distinto del acento (--fx-warn, --fx-bad, o un neutro) y reserva el acento para la acción.
- Planos y mapas en SVG: rellenos y trazos con var(--fx-…) (nunca hex), texto de al menos 12 px renderizados en 390 px (usa viewBox y comprueba), cada región es un <button> o tiene role="button", tabindex y aria-label con su valor ("Hass Bajo, 38 % de agua útil"), y el estado también va en texto, no solo en color.
- Tipografías con un solo peso: si eliges una fuente que solo trae 400 y sin cursiva (Instrument Serif, por ejemplo), no pidas negrita ni cursiva con ella (el navegador las inventa).
- En obsidian --fx-surface casi iguala a --fx-bg: para alternar bloques no basta; usa un bloque con --fx-elevated, una línea (--fx-line) o un tinte del acento con color-mix al 6–10 %.
- Planos en HTML (grid): define el plano con grid-template-areas y alturas explícitas; cada sala es un <button> con su estado en texto. En 390 px el plano se apila en una columna (misma información, sin escala). Revisa que el texto de una pieza no se salga ni choque con el borde de la siguiente.
- Un acento significa algo (estado, elegido, acción principal). No lo repartas por botón, etiqueta, enlace y nombre a la vez: usa neutros y deja el acento para lo que importa.

### Arquetipos de landing (elige UNO por el mundo del producto; no repitas el de otra landing)
La estructura por defecto («titular a la izquierda, fondo animado a la derecha, cinta de nombres, rejilla de tres tarjetas, precios») es la firma de la landing genérica. Parte de un objeto o documento real del producto y de ahí sale la composición:
1. Objeto a gran escala: el héroe ES el objeto (lomos de libros, una hoja de reserva, un parte de riego, un horario de salidas) ocupando casi todo el ancho; el titular se apoya en él, sin fondo animado.
2. Documento vivo: toda la página es una hoja (ticket, carta, boleta, ficha) con secciones como renglones; lectura vertical de columna única, tipografía de documento.
3. Cronología: la página sigue un día, una hornada o una temporada (07:00 → 22:00); cada bloque es una hora y el movimiento sirve para avanzar en el tiempo.
4. Mapa o plano: el producto se explica sobre un plano hecho con HTML/SVG (cuarteles, salas, mesas) clicable; el resto es texto breve alrededor.
5. Conversación: el producto es un diálogo (chat, pedido por mensaje); la página se lee como esa conversación.
6. Cartel tipográfico: un titular enorme que ocupa el ancho (con SplitText o MaskedHeading) y casi nada más arriba; el contenido debajo en columnas asimétricas.
- El fondo principal va detrás de un único bloque a la vez (puedes sumarle una capa ligera; ver «Un fondo es una capa»). Si el héroe ya es un objeto o plano grande, el fondo puede ir en la franja siguiente o en el cierre, o no ir si no suma.
- Evita por defecto: la cinta de nombres o categorías (solo con datos reales que el cliente reconozca), la rejilla de 3 tarjetas con icono, «cómo funciona en 3 pasos» y las métricas sobre el héroe.
- Variación de superficie en temas muy planos (obsidian, emerald): alterna bloques con el color de fondo, el color de superficie (--fx-surface) y un bloque a sangre con otro matiz; no dejes toda la página en un solo negro.
- Cada bloque, en cualquier tema, tiene una razón de ser; si lo borras y no se pierde nada, bórralo.

### Cómo se monta un fondo con texto (solo si tu arquetipo lo pide; es un ejemplo de mecánica, no una receta de página)
\`\`\`tsx
<section className="hero">            {/* position: relative; overflow: hidden; min-height: 80svh */}
  <Silk />                             {/* absolute inset-0 por dentro; el contenido va después y con position: relative */}
  <div className="hero__body">
    <SplitText as="h1" by="words" className="fx-display" text="Pan de masa madre, sin prisa" />
    <p>Hornada de 7 a 11. Pedido hasta las 22 h del día anterior.</p>
    <Magnet><Button variant="primary">Reservar mi hogaza</Button></Magnet>
  </div>
</section>
\`\`\`
- Texto sobre un fondo animado: peso medio o alto, tamaño grande y un velo con var(--fx-bg) al 40–60 % si el fondo es luminoso.
- En móvil el fondo se mantiene o se sustituye por el color del tema; no hagas que el titular dependa de él.
- Los componentes son una paleta de acentos, no una estructura: la jerarquía, el texto y la composición siguen las secciones 4 a 9.

### Un fondo es una capa, no un bloque
- El fondo NO da altura a la sección: la altura la da el contenido (padding), nunca min-height de 100svh solo "para que se vea el fondo". Una sección con fondo mide lo que mide su texto más 64–120 px de padding.
- Un fondo ocupa una franja concreta (héroe, o una banda de cierre) y acaba ahí; no lo estires a media página ni lo repitas.
- Va con position: absolute; inset: 0 dentro de un contenedor position: relative; overflow: hidden, y el contenido encima con position: relative (z-index 1).
- Se pueden combinar capas: apílalas dentro del mismo contenedor (la de abajo, el fondo principal; la de arriba, una cuadrícula o puntos con className=\"fx-bg-dim\", o fx-bg-fade (hacia abajo) o fx-bg-fade fx-bg-fade--up (hacia arriba) para que el fondo se disuelva hacia la siguiente sección). Solo UNA de las capas puede ser de shader; las demás, CSS o canvas ligero.
- Varias franjas con fondos distintos (héroe con uno, cierre con otro) dan ritmo; no repitas el mismo fondo en dos franjas.

### Texto dentro de ilustraciones y SVG: nada encima de nada
En los planos, diagramas e ilustraciones con rótulos es donde más se encima el texto (una etiqueta sobre un canal, un número tapando un icono, dos rótulos pisándose al cambiar de ancho). Reglas:
- Cada rótulo tiene su zona despejada: colócalo en un hueco del dibujo, o fuera con una línea guía corta. Con paint-order: stroke y un halo del color del fondo (stroke: var(--fx-bg); stroke-width: 3–4px) el texto se separa del dibujo, pero NO sustituye a dejar el hueco.
- Los elementos animados (una pieza que viaja, un destello) no pasan por debajo de un rótulo: recorre su trayecto completo y comprueba que no cruza ninguna etiqueta, o desvía el trayecto.
- A 390 px recompón el dibujo: otro viewBox o una versión vertical con sus propios rótulos. Un texto de 16 px en un viewBox de 1600 se renderiza a 4 px y no se lee. El texto final debe medir ≥ 11–12 px en pantalla.
- Comprobación obligatoria con Playwright a 390, 768 y 1280 px (y de nuevo a mitad de una animación): recorre todos los <text> de cada <svg>, calcula getBoundingClientRect() y falla si dos rótulos se solapan o si un rótulo solapa una forma que no sea el fondo. Ejemplo:
  const r = await page.evaluate(() => [...document.querySelectorAll("svg")].flatMap((svg) => { const t = [...svg.querySelectorAll("text")].map((e) => [e.textContent.trim(), e.getBoundingClientRect()]); const o = []; for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) { const a = t[i][1], b = t[j][1]; if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) o.push([t[i][0], t[j][0]]); } return o; }));
  Para texto contra formas: usa document.elementsFromPoint(x, y) en el centro y las esquinas de cada rótulo y mira qué elementos no-fondo quedan debajo.
- Mira también la captura a ojo: la comprobación automática no ve un texto que pisa un trazo fino o una forma animada.

### Sin cosas encimadas
- Nada se superpone por accidente: dos textos, un botón sobre un título, una tarjeta tapando un dato, un badge pisando una cifra. Solo se solapa lo que es una decisión de composición (una ficha sobre un plano, un número que sobresale de un bloque) y entonces lo haces con z-index explícito, margen calculado y comprobado a 390 y a 1280.
- No uses márgenes negativos ni position: absolute para "colocar" texto en el flujo; usa grid o flex con gap.
- Textos grandes en vw/clamp: comprueba que no pisan al siguiente bloque ni se salen del ancho (overflow-x = 0).
- Revisa en captura cada sección a 390 px y a 1280 px buscando solapes antes de dar la landing por terminada.

### Rendimiento, sobre todo en teléfono
- Un solo shader por franja visible (más capas solo si son CSS o canvas ligero); en móvil considera sustituirlo por el color o --fx-bg-image del tema (matchMedia("(pointer: coarse)")).
- Carga los fondos y efectos pesados con React.lazy + Suspense para que el primer pintado no espere al shader.
- No mezcles fondo animado con muchos efectos de texto y de puntero a la vez en el mismo bloque; elige uno.
- Imágenes con width/height y loading="lazy"; no más de 2 familias de fuente.
- Un fondo de shader NO debe reiniciarse al vivir la página: Facet ya conserva el tiempo y no repite la entrada cuando el contenedor cambia de tamaño (barra del navegador móvil, fuentes que cargan, saltos de layout). Para no provocarlo tú: dale al contenedor del fondo una altura estable (\`inset: 0\` dentro de una franja con \`min-height\` fija, no una altura que dependa de contenido que carga después), no cambies su \`key\` ni lo desmontes/montes con condiciones que cambian al hacer scroll, y no lo metas en un componente que se re-crea en cada render. Si ves el fondo "arrancar" dos o tres veces, es una de esas tres causas.
- Facet ya pausa los fondos fuera de pantalla y baja la resolución en táctil: no lo reimplementes.

### Piezas de interfaz de pago (úsalas cuando el producto las pide)
- CommandPalette + Kbd: productos con muchas acciones o secciones (paneles, herramientas, documentación). Se abre con ⌘K / Ctrl K; no añadas otro buscador flotante.
- Menu (acciones de una fila o de un botón «⋯») y Drawer (detalle de un registro sin salir de la lista: un pago, un cliente, un pedido; en móvil sube desde abajo). Para confirmar algo destructivo o un formulario corto usa Modal.
- TransactionList (movimientos: concepto, fecha, cifra con signo y color, siempre alineada a la derecha), Timeline (historial de un pago, pedido o ticket), Segmented (2–4 opciones excluyentes: periodo, vista, tipo) y EmptyState (lista vacía: qué falta y la acción que lo arregla). No hagas filas de movimientos con divs propios ni un historial con viñetas.
- Calendar (\`mode="range"\` para reservas y filtros de fechas; \`disabled\` y \`marks\` para días sin disponibilidad o con cita). No uses <input type="date"> cuando el flujo es de reserva o de rango.
- Para landings: BentoGrid/BentoCard (cuatro o cinco ventajas con jerarquía distinta; no seis tarjetas iguales), PricingCard (uno destacado con \`featured\`, sin comparar más de tres), Marquee (clientes o citas reales del producto, nunca logos inventados de marcas reales) y CodeBlock (si el producto es una API o una herramienta de desarrollo).
- Cada pieza ya trae su teclado, su foco y su versión móvil: no la envuelvas en otra tarjeta ni le pongas un estilo propio encima.

### Gráficos y datos: usa los del kit, no los inventes
- Para series y comparaciones corrientes usa AreaChart, BarChart, Donut, ParticleChart y Stat (traen colores, radio, teclado y cursor). No simules gráficas con curvas "de montaña" ni barras de divs. Si el gráfico ES la imagen del producto (un espectro, una traza, un mapa de calor), puedes dibujarlo en SVG con tus datos reales, con ejes y unidades rotulados, valores reales y una tabla equivalente oculta para lectores de pantalla.
- Un gráfico de panel de pagos (Stripe, Mercury, Revolut) NO es solo una línea: lleva eje X con fechas u horas, valores formateados (\`format\`: €, m, %), cursor con valor al pasar el puntero o tocar, un rango destacado y anotaciones de los puntos que importan. En AreaChart: \`labels\`, \`format\`, \`yTicks\`, \`smooth\`, \`band={{ from, to, label }}\` (franja: Black Friday, ventana elegida, horario) y \`marks={[{ at, label }]}\` (récord, pleamar, hoy, pago). Pásalo con datos reales del producto, con el mismo formato que usa el texto de al lado.
- Cada cifra grande que acompaña a una serie va en Stat (con \`delta\`) y, si hay tendencia, un AreaChart pequeño en su \`footer\`. Una serie que cambia con un selector (rango, ventana, cliente) se rehace entera, no solo el título.
- Si una variable no cabe en ningún gráfico del kit, preséntala como tabla o lista con Progress; no como dibujo.

### Imágenes de borrador y números animados
- Mientras no haya fotos reales usa Picture (\`<Picture scene="peaks|dunes|sea|hills|city|arches" seed={n} label="…" />\`), útil como imagen temporal y relleno secundario. También puedes usar imágenes reales si las hay (fotos del usuario, assets del proyecto). Con imágenes reales o temporales trátalas con oficio: recorte intencionado, máscara con tus formas, duotono o tinte con la paleta, grano; nunca un rectángulo pegado. Si no hay imágenes reales, la imagen principal de la landing la dibujas tú (sección 5) en vez de dejar solo Picture, que es genérico. Nada de cajas grises ni un <img> roto. Con fotos reales, pon la tuya y deja Picture como respaldo. Siempre con \`label\` descriptivo.
- No estilices por etiqueta dentro de un bloque que contiene componentes (\`.kpis span\`, \`.kpis b\`, \`.card div\`): esas reglas también alcanzan las piezas internas del componente (Counter, Badge, Tabs…) y lo rompen (números del contador atascados a medio rodar). Usa clases propias (\`.kpi__label\`) o el selector hijo directo (\`.kpis > div > span\`).
- Counter (números que ruedan) fija su alto a 1em y alinea todo arriba: si lo pones dentro de un bloque con otro tamaño de letra, ponle el tamaño al propio Counter (\`--fx-counter-size\` o \`font-size\` en su clase), no al contenedor, y comprueba en 390 px y en escritorio que cifras, puntos y símbolo (€, %) quedan en la misma línea base.

### Acciones y texto animado en móvil
- Con la cabecera de la landing y la primera sección, en 390 px reduce el aire vertical: si el hero deja más de ~100 px vacíos bajo el último elemento antes de la siguiente sección, recórtalo con un media query (padding del hero y de la sección siguiente a la mitad).
- Dos botones juntos en 390 px: apílalos en columna, del mismo ancho (\`flex-direction: column; align-items: stretch\` y \`.fx-btn { width: 100%; justify-content: center }\`), centrados con el resto del bloque. Nunca uno a la izquierda y otro más estrecho.
- StarBorder, Magnet y BorderGlow envuelven el botón y le suman relleno o un recuadro: dentro de ese envoltorio el botón queda MÁS ESTRECHO que uno suelto. En móvil pon el envoltorio en \`display: block\` y, si hace falta, \`.fx-star__c { padding: 0; border: 0; background: none }\` con el botón al 100 %, y mide en captura que ambos botones tengan el mismo ancho y el mismo borde izquierdo.
- Los efectos que dependen del scroll (ScrollFloat, ScrollReveal) solo se completan si queda recorrido DESPUÉS del elemento. Al final de la página (cierre, último bloque) la frase se queda a medias y no se lee entera: ahí usa SplitText o un titular normal, que se activan al entrar en vista. Prueba haciendo scroll hasta el fondo en móvil y lee la frase completa.
- Un efecto de revelado nunca puede dejar el texto importante ilegible o incompleto en táctil: el texto debe leerse completo sin puntero y sin scroll extra.

- DotGrid y Particles no se omiten solos en táctil: envuélvelos como los de shader (\`matchMedia("(pointer: coarse)")\`) o déjalos con pocas partículas. Silk y Grainient ya se adaptan solos a temas claros (usan el color de fondo del tema); LightRays y otros piden el color en hex: léelo con getComputedStyle(document.querySelector(".fx-root")).getPropertyValue("--fx-accent"), no desde documentElement.
- PillNav con 4 o más etiquetas largas se desplaza en horizontal en 390 px; acorta las etiquetas (una palabra) para que quepa sin desplazarse.

### Cabecera fija: solo lo que se usa
- Con una barra fija (arriba o abajo), TODA sección enlazada necesita \`scroll-margin-top\` = alto de la barra + 24 px en escritorio (y en móvil si la barra está arriba). Si no, al pulsar «Tablero» el título y la primera fila quedan TAPADOS por la barra y parece que el contenido está detrás. Compruébalo pulsando cada enlace y mirando en captura qué queda bajo la barra.
- Si la página es larga, lo que debe quedarse fijo es la NAVEGACIÓN entre secciones (una barra de 44 px con 3–5 enlaces y el estado activo), no todo el mástil: el nombre grande, la fecha o la cinta de estado se van con el scroll. Ejemplo: mástil editorial arriba (no fijo) y debajo una \`<nav>\` con \`position: sticky; top: 0; z-index: 40; background: var(--fx-bg)\` (el sticky debe ser hijo de un contenedor tan alto como la página: ponlo fuera del <header>).
- Toda landing lleva ALGO de cabecera, aunque sea mínimo: una línea fina arriba (no fija) con el nombre de la marca a la izquierda, un dato vivo en el centro (horario, estado, edición) y la acción principal a la derecha, en mayúsculas pequeñas o mono, sin caja ni botón relleno. Así el visitante sabe dónde está y cómo actuar sin que compita con el titular. Con un héroe de cartel tipográfico es la opción correcta: esa línea más SectionRail y ScrollProgress, y en móvil una barra inferior con la acción (en ese caso oculta la acción de la línea superior para no repetirla tres veces).
- Lo que no hace falta es el patrón genérico (logo + 4 enlaces + botón relleno). Si la página tiene muchas secciones, añade la navegación sticky de 44 px de arriba.

### Cómo se evita la landing genérica con estos componentes
- Estructura de landing: héroe con UNA promesa concreta y UNA acción, una demostración real del producto (captura, plano, carta, tabla de precios con cifras reales), un bloque de prueba con nombres, y un cierre con la acción. No hace falta rejilla de tres funciones ni "cómo funciona en 3 pasos" por defecto.
- Cada landing necesita UN elemento memorable propio del mundo del producto (una hoja de pedido, un horario de salidas, un cuaderno): constrúyelo con HTML y datos reales; los efectos de este apartado lo acompañan, no lo sustituyen.
- Cambia de verdad lo que el tema deja tocar: radios, densidad, escala tipográfica y color de acento. Dos landings con distinto tema pero el mismo esqueleto siguen siendo la misma landing.

## 14. Explota el tema: la identidad sale de sus tokens, no de colores sueltos
Cada tema trae más que una paleta: fuente de display y su peso, radios, densidad, sombras, desenfoque, brillo de borde (sheen), una imagen de fondo (--fx-bg-image) y un color primario propio. Si tu página solo usa --fx-bg y --fx-accent, estás usando el 20 % del tema y se verá igual que otra con otro color.
- Todo texto grande lleva la clase fx-display (fuente, peso y tracking del tema). Los rótulos pequeños, --fx-label-case y --fx-font-mono. Define tus fuentes ELEGIDAS (sección 6) sobrescribiendo --fx-font-display, --fx-font-sans y --fx-font-mono en un único sitio, y deja que el resto herede.
- Radios SIEMPRE con var(--fx-r-card), var(--fx-r-ctl) y var(--fx-r-pill): la forma del tema (contenida en paper, amplia en tonal y nord) es parte de su identidad. Tarjetas, imágenes, planos, campos y botones comparten el mismo vocabulario de radios.
- Profundidad con --fx-shadow, --fx-shadow-sm, --fx-blur y --fx-sheen: usa fx-card y fx-island tal cual para recibir ese tratamiento (cristal en liquid/aurora, plano en obsidian/emerald, suave en nord). Cuando hagas tus propias superficies, hereda esos tokens.
- Aplica --fx-bg-image al fondo de la página o de las franjas (background: var(--fx-bg-image), var(--fx-bg)): en aurora, mesh y liquid es la mitad del tema.
- Densidad: --fx-ctl-h, --fx-pad y --fx-fs marcan el ritmo. En ledger la landing debe sentirse densa (tablas, columnas, números); en tonal y nord, amplia y de formas generosas.
- Carácter por tema (cómo se nota en una landing):
  - aurora: superficies de cristal con blur sobre un fondo de color; fondo Aurora/SoftAurora/Iridescence/Orb; acento violeta controlado.
  - obsidian: negro profundo, un único ámbar, líneas de 1 px, tipografía grande y pesada; el contraste lo da la escala, no los colores. Bloques alternos con --fx-elevated o líneas.
  - paper: columna de lectura, regla fina, serif de lectura, acento de tinta azul solo para lo que importa; ornamento mínimo.
  - tonal: jerarquía por bloques de color tonales grandes (acento al 10–25 % sobre el fondo), formas muy redondeadas, sin sombras.
  - liquid: vidrio con blur profundo sobre un fondo vivo (Orb, LiquidChrome, Prism, Iridescence); tarjetas translúcidas flotando.
  - mesh: luminoso; malla de degradado de fondo, titulares grandes, acento índigo; Grainient/Silk/SoftAurora en tono claro.
  - ledger: denso y serio; tabla, barra lateral oscura, cifras tabulares; efectos mínimos pero reales (Counter, Tabs, Table, Progress).
  - emerald: --fx-bg-image es none; si quieres textura define la tuya (surcos, cuadrícula) con repeating-linear-gradient sobre un bloque; Counter admite --fx-counter-size; líneas verdes finas, mono para datos, un solo color vivo; Threads, DotGrid, Particles, Lightning.
  - nord: pasteles fríos, radios amplios, sombras suaves; fondos Aurora/SoftAurora/Grainient tenues.
- Comprueba el tema en la captura: con el color del acento tapado, ¿se reconoce el tema por la forma, la tipografía y la superficie? Si no, estás usando poco del tema.
- Composición (más allá de la rejilla): contraste de escala brutal (titulares de 7–10 rem junto a texto de 14 px), bloques a sangre que alternan fondo, columnas desiguales (2:1, 5:3), un elemento que rompe el margen o se solapa con el bloque anterior, una columna sticky que acompaña un bloque largo, una cinta (TextLoop) con contenido REAL (clientes, oficios, ingredientes), tarjetas de alturas distintas (bento) en vez de iguales.
`;
}
