import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { themes } from "@facet/core";

const KEY = "facet-theme";
const read = () => { try { const v = localStorage.getItem(KEY); return themes.some((t) => t.id === v) ? (v as string) : "aurora"; } catch { return "aurora"; } };

const Ctx = createContext<{ theme: string; setTheme: (t: string) => void }>({ theme: "aurora", setTheme: () => {} });
export const useSite = () => useContext(Ctx);
export function SiteProvider({ children }: { children: ReactNode }) {
  const [theme, set] = useState(read);
  const setTheme = (t: string) => { set(t); try { localStorage.setItem(KEY, t); } catch { /* sin almacenamiento: el tema vive solo en memoria */ } };
  return <Ctx.Provider value={{ theme, setTheme }}>{children}</Ctx.Provider>;
}

/** Router por hash: #/ruta/sub  → { page, sub } */
export function useRoute() {
  const parse = () => { const [, page = "", sub = ""] = location.hash.split("/"); return { page, sub }; };
  const [r, set] = useState(parse);
  useEffect(() => { const h = () => set(parse()); addEventListener("hashchange", h); return () => removeEventListener("hashchange", h); }, []);
  return r;
}

export function useCopy() {
  const [done, set] = useState<string | null>(null);
  return { done, copy: async (text: string, id = text) => { try { await navigator.clipboard.writeText(text); set(id); setTimeout(() => set(null), 1600); } catch { /* portapapeles bloqueado */ } } };
}
