export const meta = { title: "RadialMenu", group: "Gestos", desc: "Menú radial: mantén pulsado (ratón o dedo) y suelta sobre una opción, o clic derecho. Con teclado: Intro, tecla Menú o Mayús+F10, flechas, Intro y Esc." };
import { useState } from "react";
import { RadialMenu } from "@facet/react";

const I = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
export default function Demo() {
  const [last, setLast] = useState("");
  const go = (t: string) => () => setLast(t);
  return (
    <div style={{ display: "grid", gap: 14, maxWidth: 460 }}>
      <RadialMenu label="Acciones de la foto" style={{ display: "grid", placeItems: "center", height: 220, border: "var(--fx-bw) dashed var(--fx-line-strong)", textAlign: "center", padding: 16 }}
        items={[
          { id: "like", label: "Me gusta", icon: <I d="M12 21s-7-4.6-9.3-9A5.4 5.4 0 0112 6a5.4 5.4 0 019.3 6c-2.300 4.400-9.300 9-9.300 9z" />, onSelect: go("Me gusta") },
          { id: "share", label: "Compartir", icon: <I d="M4 12v7h16v-7M12 3v12M7 8l5-5 5 5" />, onSelect: go("Compartir") },
          { id: "copy", label: "Copiar enlace", icon: <I d="M9 9h10v10H9zM5 15V5h10" />, onSelect: go("Copiar enlace") },
          { id: "lock", label: "Bloqueada", icon: <I d="M6 11h12v9H6zM8 11V8a4 4 0 018 0v3" />, disabled: true },
          { id: "del", label: "Eliminar", icon: <I d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />, danger: true, onSelect: go("Eliminar") },
        ]}>
        <span>Mantén pulsado aquí, o pulsa Intro con el foco.<br /><span className="fx-muted">Clic derecho también.</span></span>
      </RadialMenu>
      <p className="fx-muted" style={{ margin: 0 }}>{last ? `Elegiste: ${last}` : "Sin elegir todavía."}</p>
    </div>
  );
}
