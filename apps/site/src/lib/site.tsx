import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { themes } from "@facet/core";

const KEY = "facet-theme-v2";
export const DEFAULT_THEME = "paper";
const read = () => { try { const v = localStorage.getItem(KEY); return themes.some((t) => t.id === v) ? (v as string) : DEFAULT_THEME; } catch { return DEFAULT_THEME; } };

const MKEY = "facet-motion";
type Ctxt = { theme: string; setTheme: (t: string) => void; reduced: boolean; setReduced: (r: boolean) => void };
const Ctx = createContext<Ctxt>({ theme: DEFAULT_THEME, setTheme: () => {}, reduced: false, setReduced: () => {} });
export const useSite = () => useContext(Ctx);
export function SiteProvider({ children }: { children: ReactNode }) {
  const [theme, set] = useState(read);
  // al cambiar de tema se apagan las transiciones un instante: todo el sitio cambia a la vez, sin que unos elementos se animen y otros no
  const setTheme = (t: string) => { const d = document.documentElement; d.dataset.fxSwitch = "1"; set(t); requestAnimationFrame(() => requestAnimationFrame(() => delete d.dataset.fxSwitch)); try { localStorage.setItem(KEY, t); } catch { /* sin almacenamiento: el tema vive solo en memoria */ } };
  // movimiento: sigue al sistema (prefers-reduced-motion en CSS) y se puede reducir además desde la isla
  const [reduced, setR] = useState(() => { try { return localStorage.getItem(MKEY) === "reduced"; } catch { return false; } });
  const setReduced = (r: boolean) => { setR(r); try { localStorage.setItem(MKEY, r ? "reduced" : "full"); } catch { /* sin almacenamiento */ } };
  useEffect(() => { document.documentElement.dataset.fxMotion = reduced ? "reduced" : "full"; }, [reduced]);
  return <Ctx.Provider value={{ theme, setTheme, reduced, setReduced }}>{children}</Ctx.Provider>;
}

/** Router por hash: #/pagina/a/b → { page, sub, parts } */
export function useRoute() {
  const parse = () => { const parts = location.hash.replace(/^#\/?/, "").split("/"); return { page: parts[0] ?? "", sub: parts[1] ?? "", parts }; };
  const [r, set] = useState(parse);
  useEffect(() => { const h = () => set(parse()); addEventListener("hashchange", h); return () => removeEventListener("hashchange", h); }, []);
  return r;
}

export function useCopy() {
  const [done, set] = useState<string | null>(null);
  return { done, copy: async (text: string, id = text) => {
    // navigator.clipboard solo existe en HTTPS/localhost: al probar por IP en el teléfono hace falta el método clásico
    let done = false;
    try { await navigator.clipboard.writeText(text); done = true; } catch { /* sigue con el respaldo */ }
    if (!done) { const t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select(); try { done = document.execCommand("copy"); } catch { /* sin permiso */ } t.remove(); }
    if (done) { set(id); setTimeout(() => set(null), 1600); }
  } };
}

/** true cuando el viewport es de teléfono; ahí la demo se muestra a pantalla completa, sin marco. */
export function useNarrow(px = 700) {
  const q = `(max-width: ${px - 1}px)`;
  const [n, set] = useState(() => matchMedia(q).matches);
  useEffect(() => { const m = matchMedia(q); const h = () => set(m.matches); m.addEventListener("change", h); return () => m.removeEventListener("change", h); }, [q]);
  return n;
}
