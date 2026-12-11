// facetui check: detecta señales de "diseño en piloto automático" en el código del proyecto.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const SKIP = new Set(["node_modules", "dist", "build", ".git", ".next", ".astro", ".svelte-kit", ".output", "coverage", "shots", "screenshots", ".playwright-mcp"]);
const EXT = /\.(css|scss|html|astro|vue|svelte|tsx|jsx|ts|js|mjs|md|mdx)$/;

function walk(dir, skipDir, out = []) {
  for (const n of readdirSync(dir)) {
    if (SKIP.has(n) || n.startsWith(".")) continue;
    const p = join(dir, n), s = statSync(p);
    if (s.isDirectory()) { if (p !== skipDir) walk(p, skipDir, out); } else if (EXT.test(n) && s.size < 600_000 && !/\.(min)\./.test(n) && n !== "FACET.md") out.push(p);
  }
  return out;
}

function hue(hex) {
  let h = hex.replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join(""); if (h.length < 6) return null;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d < 0.12) return null;
  const x = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return Math.round(((x * 60) + 360) % 360);
}
const isPurple = (c) => { const h = hue(c); return h !== null && h >= 245 && h <= 300; };
const emoji = /\p{Extended_Pictographic}/u;
const OVERUSED = /^\s*["']?(?:inter|roboto|open sans|dm sans|space grotesk|poppins|montserrat|playfair display|source serif 4|ibm plex (?:sans|serif)|jetbrains mono)(?: variable)?["']?\s*[,;]/i;
const SYSTEM_ONLY = /^(?:\s*(?:"?(?:inter(?: variable)?|roboto|arial|helvetica(?: neue)?|system-ui|-apple-system|blinkmacsystemfont|segoe ui|sans-serif|ui-sans-serif|open sans)"?)\s*,?)+$/i;

export function check(root, { strict = false } = {}) {
  const facetDir = (() => { try { const c = JSON.parse(readFileSync(join(root, "facet.json"), "utf8")); return join(root, c.dir ?? "src/facet"); } catch { return join(root, "src/facet"); } })();
  const files = walk(root, facetDir);
  const found = [];
  const add = (level, rule, file, line, msg) => found.push({ level, rule, file: file.startsWith("(") || file === "package.json" ? file : relative(root, file).split(sep).join("/"), line, msg });
  const all = { reduced: false, focus: false, selection: false, motion: false, fontFace: false, uppercase: 0, sections: 0, cards: 0 };
  const hasFontsrc = files.some((f) => /@fontsource|@font-face|fonts\.googleapis|fonts\.bunny|fonts\.css/.test(readFileSync(f, "utf8")));

  for (const f of files) {
    const text = readFileSync(f, "utf8"), lines = text.split("\n"), isMd = /\.mdx?$/.test(f), isStyle = /\.(css|scss)$/.test(f) || /<style/.test(text);
    if (isMd) continue;
    lines.forEach((l, i) => {
      const n = i + 1;
      if (/gradient\(/i.test(l)) {
        const cols = l.match(/#[0-9a-f]{3,8}\b/gi) ?? [];
        if (cols.some(isPurple) || /\b(purple|violet|indigo|fuchsia)\b/i.test(l)) add("error", "degradado-morado", f, n, "Degradado morado/azul-violeta: la firma de la IA genérica. Usa un color plano con intención.");
      }
      if (/background-clip\s*:\s*text|-webkit-background-clip\s*:\s*text|fx-gradient-text/i.test(l)) add("error", "texto-degradado", f, n, "Texto con degradado: el énfasis va con peso o tamaño.");
      if (/font-style\s*:\s*italic|class(?:Name)?="[^"]*\bitalic\b/i.test(l)) add("warn", "cursiva", f, n, "Cursiva: úsala solo si el contenido la pide y con una fuente que tenga cursiva real; para énfasis usa peso.");
      if (/text-transform\s*:\s*uppercase|\buppercase\b/.test(l)) all.uppercase++;
      all.sections += (l.match(/(?:>|["'`])\s*0[1-9]\s*(?:<|["'`])/g) ?? []).length;
      const sh = l.match(/box-shadow\s*:\s*([^;]+)/i);
      if (sh) {
        if (/(^|\s)-?\d+px\s+-?\d+px\s+0(px)?\s+(?!-)/.test(sh[1]) && !/inset/.test(sh[1])) add("warn", "sombra-dura", f, n, "Sombra dura sin desenfoque: solo en un mundo neobrutalista elegido a propósito.");
        const g = sh[1].match(/(?:^|,)\s*0(?:px)?\s+0(?:px)?\s+(\d+)px[^,]*(?:#[0-9a-f]{3,8}|rgba?\(|hsla?\()/i);
        if (g && +g[1] >= 12) add("warn", "glow", f, n, "Brillo de color sin desplazamiento (glow): es decoración. Usa sombra con offset o ninguna.");
      }
      if (/border-(left|right)\s*:\s*([2-9]|\d{2,})px\s+solid/i.test(l)) add("warn", "borde-lateral", f, n, "Borde lateral grueso de color en tarjeta/alerta: separa con espacio o fondo.");
      if (/lorem ipsum|usuario \d\b|user ?\d\b|john doe|jane doe|your (?:name|company) here/i.test(l)) add("error", "relleno", f, n, "Texto de relleno: usa datos y nombres reales del dominio.");
      if (/\b(Potencia tu|Lleva tu .* al siguiente nivel|Revoluciona|Todo lo que necesitas|Unleash|Supercharge|Elevate your)\b/i.test(l)) add("warn", "copy-generico", f, n, "Eslogan genérico: habla con la voz y los datos del producto.");
      if (!isStyle && />[^<>{}]*\p{Extended_Pictographic}[^<>{}]*</u.test(l) && !/aria-hidden/.test(l) && emoji.test(l) && !/(\/\/|\/\*)/.test(l)) add("warn", "emoji-icono", f, n, "Emoji como icono: usa una librería de iconos con un solo trazo.");
      if (/box-shadow\s*:\s*inset\s+-?\d+px\s+0(px)?\s+0/i.test(l)) add("warn", "borde-lateral", f, n, "Borde lateral grueso hecho con box-shadow inset: separa con espacio o fondo.");
      if (/<(cite|em|i)[\s>]/.test(l) && !isStyle) all.italicTag = true;
      if (/font-style\s*:\s*normal/.test(l) || /-italic/.test(l)) all.italicOk = true;
      if (/prefers-reduced-motion/.test(l)) all.reduced = true;
      if (/:focus-visible|:focus\b/.test(l)) all.focus = true;
      if (/::selection/.test(l)) all.selection = true;
      if (/\banimation\s*:|@keyframes|transition\s*:/.test(l)) all.motion = true;
      const ff = l.match(/font-family\s*:\s*([^;}]+)/i);
      if (ff && !/var\(/.test(ff[1]) && SYSTEM_ONLY.test(ff[1].trim())) add("warn", "tipografia-defecto", f, n, "Tipografía por defecto (Inter/Roboto/system) sin carácter propio: elige una familia con intención y cárgala.");
    });
    all.cards += (text.match(/\bfx-card\b/g) ?? []).length;
  }

  if (all.uppercase >= 6) add("warn", "mayusculas-repetidas", "(proyecto)", 0, `Etiquetas en mayúsculas repetidas (${all.uppercase}): suelen ser eyebrows sobre cada título. Quita las que no aporten.`);
  if (all.sections >= 2) add("error", "numeros-de-seccion", "(proyecto)", 0, "Números de sección 01/02/03: quítalos salvo que la secuencia importe al lector.");
  if (all.cards >= 8) add("warn", "rejilla-de-tarjetas", "(proyecto)", 0, `fx-card aparece ${all.cards} veces: ¿rejilla de tarjetas iguales? Alterna jerarquía, listas o tablas.`);
  const src = files.filter((f) => /\.(tsx|jsx|vue|svelte|astro)$/.test(f)).map((f) => readFileSync(f, "utf8")).join(" ");
  if (src) {
    const has = (re) => re.test(src);
    if (!has(/<(Aurora|SoftAurora|Plasma|PlasmaWave|Iridescence|Silk|LiquidChrome|Grainient|Galaxy|Prism|Orb|DarkVeil|LightRays|LightPillar|Threads|GradientBlinds|Dither|Hyperspeed|RetroGrid|DotGrid|Particles|LetterGlitch|Lightning|PixelSnow|Ballpit|MatrixRain)\b/)) add("warn", "sin-fondo", "(proyecto)", 0, "Ningún fondo animado del kit: la guía (sección 13) pide al menos uno, en el héroe o en una franja propia.");
    if (!has(/<(SplitText|ScrollFloat|ScrollReveal|RotatingText|TypingText|DecryptedText|ScrambledText|MaskedHeading|DepthText|TrueFocus|TextCursor|FuzzyText|GlitchText|ShinyText|TechText|TextLoop|CurvedLoop|SplitFlap|AsciiText|Counter)\b/)) add("warn", "sin-texto-animado", "(proyecto)", 0, "Ningún efecto de texto del kit (SplitText, RotatingText, Counter…).");
    if (!has(/<(SpotlightCard|TiltCard|GlareHover|StarBorder|BorderGlow|ClickSpark|Magnet|MagnetLines)\b/)) add("warn", "sin-efectos", "(proyecto)", 0, "Informativo: ningún efecto de interacción del kit. Solo añade uno si suma al producto.");
    if (!files.some((f) => /var\(--fx-bg-image|var\(--fx-shadow|var\(--fx-r-card/.test(readFileSync(f, "utf8")))) add("warn", "tema-sin-explotar", "(proyecto)", 0, "No usas --fx-bg-image, --fx-shadow ni --fx-r-card: sección 14 de la guía (explota los tokens del tema).");
  }
  if (all.italicTag && !all.italicOk) add("warn", "cursiva-falsa", "(proyecto)", 0, "Usas <cite>, <em> o <i> sin cursiva real cargada ni un reset: el navegador inventa una oblicua. Añade `cite, em, i { font-style: normal }` o importa el archivo -italic de la fuente.");
  if (all.motion && !all.reduced) add("warn", "movimiento", "(proyecto)", 0, "Hay animaciones sin @media (prefers-reduced-motion).");
  if (files.some((f) => /\.(css|scss|html|astro|vue|svelte|tsx|jsx)$/.test(f)) && !all.focus) add("error", "foco", "(proyecto)", 0, "No se ve ningún estilo :focus-visible: el foco con teclado debe verse.");
  if (!all.selection && files.some((f) => /\.css$/.test(f))) add("warn", "navegador", "(proyecto)", 0, "Sin ::selection temado: los restos del navegador deben seguir la paleta.");

  // fuentes del tema
  try {
    const reg = JSON.parse(readFileSync(new URL("../registry.json", import.meta.url), "utf8")), cfg = JSON.parse(readFileSync(join(root, "facet.json"), "utf8"));
    const pkg = existsSync(join(root, "package.json")) ? readFileSync(join(root, "package.json"), "utf8") : "";
    const fonts = reg.themes[cfg.theme]?.fonts ?? [], missing = fonts.filter((x) => !pkg.includes(`"${x}"`));
    if (missing.length && !hasFontsrc) add("warn", "fuentes-sin-instalar", "package.json", 0, `El tema ${cfg.theme} usa ${missing.join(", ")} y no están instaladas: se verá con la fuente de reserva.`);
  } catch { /* sin facet.json: no se comprueban fuentes del tema */ }

  const errors = found.filter((x) => x.level === "error").length, warns = found.length - errors;
  return { found, errors, warns, files: files.length, pass: errors === 0 && (!strict || warns === 0) };
}

export function printReport(r) {
  for (const x of r.found.sort((a, b) => (a.level === b.level ? 0 : a.level === "error" ? -1 : 1))) console.log(`${x.level === "error" ? "ERROR" : "aviso"}  ${x.file}${x.line ? ":" + x.line : ""}  [${x.rule}]  ${x.msg}`);
  console.log(`\n${r.files} archivos revisados · ${r.errors} errores · ${r.warns} avisos\n${r.pass ? "✔ Pasa el chequeo." : "✘ No pasa: corrige los errores (y justifica cada aviso que conserves)."}`);
}
