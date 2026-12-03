export const meta = { title: "Button · tamaños, iconos y estados", group: "Acciones", desc: "sm / md / lg / icon, bloque, cargando y deshabilitado." };
import { useState } from "react";
import { Button } from "@facet/react";
import { ArrowRight, Plus, Settings } from "lucide-react";

export default function Demo() {
  const [busy, setBusy] = useState(false);
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
        <Button size="sm">Pequeño</Button>
        <Button>Mediano</Button>
        <Button size="lg">Grande <ArrowRight size={16} /></Button>
        <Button size="icon" variant="outline" aria-label="Ajustes"><Settings size={17} /></Button>
        <Button variant="soft"><Plus size={16} /> Nuevo</Button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Button loading={busy} onClick={() => { setBusy(true); setTimeout(() => setBusy(false), 1600); }}>{busy ? "Guardando…" : "Pulsa para cargar"}</Button>
        <Button disabled>Deshabilitado</Button>
      </div>
      <Button block variant="outline">Ancho completo</Button>
    </div>
  );
}
