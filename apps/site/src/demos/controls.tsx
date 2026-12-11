export const meta = { title: "Checkbox, Radio, Switch y Slider", group: "Formularios", desc: "Controles nativos con el color del tema; el Switch es un role=switch accesible." };
import { useState } from "react";
import { Checkbox, Radio, Slider, Switch } from "@facet/react";

export default function Demo() {
  const [on, setOn] = useState(true);
  const [vol, setVol] = useState(60);
  return (
    <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))" }}>
      <div style={{ display: "grid", gap: 10 }}><Checkbox label="Recordarme" defaultChecked /><Checkbox label="Recibir novedades" /></div>
      <div style={{ display: "grid", gap: 10 }}><Radio name="p" label="Mensual" defaultChecked /><Radio name="p" label="Anual (−20%)" /></div>
      <label style={{ display: "flex", gap: 12, alignItems: "center" }}><Switch checked={on} onChange={setOn} label="Notificaciones" /> Notificaciones {on ? "activas" : "pausadas"}</label>
      <label style={{ display: "grid", gap: 6 }}>Volumen · {vol}<Slider min={0} max={100} value={vol} onChange={(e) => setVol(+e.target.value)} /></label>
    </div>
  );
}
