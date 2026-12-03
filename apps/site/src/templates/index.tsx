import { useEffect, useRef, useState } from "react";
import { Theme } from "@facet/react";
import { Atlas } from "./Atlas";

export const templates = [
  { id: "resumen", name: "Resumen", desc: "Panel con indicadores, gráficos y pedidos recientes." },
  { id: "clientes", name: "Clientes", desc: "Tabla con búsqueda, filtros, paginación y alta en modal." },
  { id: "componentes", name: "Componentes", desc: "El kit completo, navegable dentro de la propia app." },
  { id: "ajustes", name: "Ajustes", desc: "Perfil, avisos y zona de riesgo con confirmación." },
  { id: "acceso", name: "Acceso", desc: "Inicio de sesión y registro." },
] as const;
export type Section = (typeof templates)[number]["id"];

/** Atlas renderizado en vivo en un tema concreto. Los temas son por contenedor: no hace falta iframe. */
export function Screen({ section, theme, onSection, height = "100%" }: { section: string; theme: string; onSection?: (s: string) => void; height?: number | string }) {
  const [own, setOwn] = useState(section);
  useEffect(() => setOwn(section), [section]);
  return (
    <Theme id={theme} className="fx-frame t-frame" style={{ height }}>
      <Atlas section={onSection ? section : own} onSection={onSection ?? setOwn} />
    </Theme>
  );
}

const SIZE = { web: [1280, 800], phone: [390, 844] } as const;

/** Miniatura viva (no interactiva): la pantalla a tamaño real, escalada a su contenedor. */
export function Thumb({ section, theme, device = "web" }: { section: string; theme: string; device?: "web" | "phone" }) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.3);
  const [seen, setSeen] = useState(false);
  const [w, h] = SIZE[device];
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / w));
    ro.observe(el);
    // renderiza la pantalla solo al acercarse al viewport: la portada tiene 8 réplicas de Atlas y en un teléfono pesan
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { rootMargin: "400px" });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, [w]);
  return (
    <div ref={box} className={`t-thumb t-thumb--${device}`} style={{ aspectRatio: `${w} / ${h}` }} aria-hidden>
      <div style={{ position: "absolute", top: 0, left: 0, width: w, height: h, transform: `scale(${k})`, transformOrigin: "0 0" }} inert>
        {seen ? <Screen section={section} theme={theme} height={h} /> : <div className="t-thumb__ph" style={{ height: h }} />}
      </div>
    </div>
  );
}
