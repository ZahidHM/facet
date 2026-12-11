/** Perfiles de producto: eligen tema por defecto y dan una receta de diseño. Fuente única para `facetui init --for`, `facetui suggest` y la guía. */
export type Profile = {
  theme: string; kind: string; words: string[];
  type: string; structure: string; avoid: string;
};

export const profiles: Profile[] = [
  { theme: "paper", kind: "Lectura y escritura (libros, ensayos, notas, revistas)", words: ["lectura", "leer", "libro", "libros", "ensayo", "nota", "notas", "blog", "editorial", "revista", "cuaderno", "periodico", "articulo", "poesia", "biblioteca", "reading", "book", "essay", "journal", "writing"],
    type: "Serif de lectura con carácter (Literata, Newsreader u otra que pruebes en especímenes) a 17–20 px, interlineado 1.6–1.75, 60–72 caracteres; sin cursiva de adorno.", structure: "Una columna de lectura protagonista, márgenes generosos, herramientas discretas al lado (notas, marcadores). La interfaz se aparta.", avoid: "Titulares gigantes, cursivas, tarjetas para cada texto, chrome de dashboard." },
  { theme: "obsidian", kind: "Herramienta de foco, creativa o de noche (dev, música, estudio, cine)", words: ["herramienta", "dev", "desarrollador", "codigo", "terminal", "editor", "musica", "estudio", "grabacion", "cine", "video", "foco", "productividad", "noche", "oscuro", "tool", "developer", "music", "studio"],
    type: "Un display con carácter propio (grotesca ancha o con ejes, probada en especímenes) y un texto sobrio; mono solo para código y medidas.", structure: "Contenido principal ancho sobre fondo casi negro, un único acento cálido, paneles separados por líneas finas.", avoid: "Degradado morado, neón, tarjetas de cristal." },
  { theme: "ledger", kind: "Gestión, contabilidad e inventario (administración densa)", words: ["contabilidad", "finanzas", "factura", "facturacion", "inventario", "erp", "admin", "administracion", "empresa", "b2b", "reportes", "informes", "stock", "nomina", "panel", "accounting", "invoice", "inventory", "backoffice"],
    type: "Una sans técnica y sobria (Instrument Sans, Hanken Grotesk…) a 14–15 px, cifras tabulares siempre; mono para códigos.", structure: "Barra lateral sobria, tablas densas con acciones por fila, filtros arriba, totales visibles.", avoid: "Tarjetas de métricas gigantes, gráficos de adorno, espacios enormes que obligan a hacer scroll." },
  { theme: "emerald", kind: "Datos, monitoreo y sistemas (infra, trading, analítica técnica)", words: ["datos", "monitoreo", "infraestructura", "trading", "bolsa", "cripto", "analitica", "logs", "metricas", "servidores", "iot", "sensor", "agro", "sostenible", "laboratorio", "ciencia", "cientifico", "investigacion", "muestras", "instrumento", "observabilidad", "monitoring", "analytics", "crypto", "metrics"],
    type: "Geist u otra sans técnica con rarezas; mono con carácter para valores; cifras tabulares.", structure: "Densidad alta, una sola vista de estado clara, alertas con causa y acción.", avoid: "Verde neón por doquier, sparklines de relleno, tarjetas métricas iguales." },
  { theme: "tonal", kind: "Móvil cercano (familia, hábitos, educación, comunidad, salud)", words: ["familia", "habitos", "educacion", "escuela", "ninos", "salud", "comunidad", "vecinos", "android", "movil", "bienestar", "gimnasio", "deporte", "habit", "family", "education", "health", "community"],
    type: "Sans humana y legible (Figtree, Onest, Roboto Flex) con títulos medianos y peso 500.", structure: "Una acción principal por pantalla, formas amplias, jerarquía por color y tamaño, navegación inferior.", avoid: "Mascotas genéricas, ilustraciones de stock, estados con solo color." },
  { theme: "mesh", kind: "Producto digital y marketing (SaaS, startup, landing, pagos)", words: ["saas", "startup", "marketing", "landing", "producto", "pagos", "suscripcion", "software", "checkout", "payments", "subscription", "saas product"],
    type: "Display con personalidad real (probada en especímenes; no la primera de la lista) + sans neutra; títulos cortos.", structure: "Una promesa concreta, una prueba real, una acción. Escenas del producto, no iconos.", avoid: "Hero con 3 métricas, rejilla de 3 tarjetas con icono, testimonios inventados." },
  { theme: "nord", kind: "Calma y planificación personal (calendario, hogar, bienestar, notas ligeras)", words: ["calma", "calendario", "agenda", "planificacion", "hogar", "casa", "tareas", "clima", "personal", "recetas", "cocina", "planner", "calendar", "tasks", "home", "recipes"],
    type: "Serif amable para títulos (Newsreader) y sans neutra para texto.", structure: "Pocos elementos por pantalla, mucho aire, color suave con un acento claro.", avoid: "Pasteles sin contraste, tarjetas idénticas, iconos de línea en todas partes." },
  { theme: "liquid", kind: "Multimedia y experiencias (fotos, reproductor, juegos, viajes, lujo)", words: ["fotos", "galeria", "reproductor", "juegos", "viajes", "lujo", "hotel", "moda", "ios", "multimedia", "streaming", "photos", "gallery", "travel", "fashion"],
    type: "Sans geométrica limpia; el contenido (imagen/vídeo) es el protagonista.", structure: "Imagen a sangre, controles flotantes mínimos, transiciones suaves.", avoid: "Glass en todo, blur como decoración, texto sobre imágenes sin contraste." },
  { theme: "aurora", kind: "Asistentes e IA (chat, copilotos, análisis conversacional)", words: ["ia", "asistente", "chat", "copiloto", "agente", "futurista", "llm", "bot", "conversacion", "assistant", "copilot", "agent"],
    type: "Un display con carácter en títulos y sans sobria en el texto; evita la tipografía por defecto de las herramientas de IA.", structure: "La conversación o el resultado al centro; contexto lateral plegable; estados de proceso claros.", avoid: "Brillo morado en todo, 'sparkles' como icono de IA, burbujas con degradado." },
];

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Puntúa cada perfil por coincidencias de palabras con la descripción; devuelve los mejores (o paper/obsidian si no hay pistas). */
export function suggestThemes(description: string, limit = 3): { profile: Profile; hits: string[] }[] {
  const words = new Set(norm(description).split(/[^a-z0-9ñ]+/).filter(Boolean));
  const scored = profiles.map((profile) => ({ profile, hits: profile.words.filter((w) => words.has(norm(w))) }))
    .filter((x) => x.hits.length).sort((a, b) => b.hits.length - a.hits.length);
  return scored.slice(0, limit);
}
