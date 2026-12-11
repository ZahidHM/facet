import type { Theme } from "./themes.ts";

/** Paquete de @fontsource para una familia del tema ("Inter Variable" → @fontsource-variable/inter; sin «Variable» → @fontsource/…). */
export function fontPackage(stack: string): string | null {
  const first = stack.split(",")[0].replace(/["']/g, "").trim();
  if (!first || /^(system-ui|ui-monospace|Georgia|serif|sans-serif|monospace)$/i.test(first)) return null;
  const variable = / Variable$/.test(first);
  const slug = first.replace(/ Variable$/, "").toLowerCase().replace(/\s+/g, "-");
  return `${variable ? "@fontsource-variable" : "@fontsource"}/${slug}`;
}

export const themeFonts = (t: Theme): string[] =>
  [...new Set([t.font.sans, t.font.display, t.font.mono].map(fontPackage).filter((x): x is string => !!x))];
