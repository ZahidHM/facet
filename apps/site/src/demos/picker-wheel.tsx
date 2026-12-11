export const meta = { title: "PickerWheel", group: "Móvil", desc: "Rueda tipo iOS con snap por scroll, vibración sutil por fila si el dispositivo la tiene, teclado (flechas, Inicio, Fin) y varias ruedas juntas para hora o fecha." };
import { useState } from "react";
import { PickerWheel } from "@facet/react";

const pad = (n: number) => String(n).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, i) => ({ value: i, label: pad(i) })), MINS = Array.from({ length: 60 }, (_, i) => ({ value: i, label: pad(i) }));
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"].map((m, i) => ({ value: i, label: m }));
export default function Demo() {
  const [h, setH] = useState(8), [m, setM] = useState(30), [mo, setMo] = useState(5);
  return (
    <div style={{ display: "grid", gap: 20, maxWidth: 360 }}>
      <div><p style={{ margin: "0 0 8px" }}>Alarma: <b>{pad(h)}:{pad(m)}</b></p>
        <div style={{ display: "flex", gap: 0, padding: "0 16px" }} className="fx-card"><PickerWheel label="Hora" items={HOURS} value={h} onChange={setH} /><PickerWheel label="Minutos" items={MINS} value={m} onChange={setM} /></div></div>
      <div><p style={{ margin: "0 0 8px" }}>Mes: <b>{MONTHS[mo]!.label}</b></p>
        <div style={{ padding: "0 16px" }} className="fx-card"><PickerWheel label="Mes" items={MONTHS} value={mo} onChange={setMo} rows={7} /></div></div>
    </div>
  );
}
