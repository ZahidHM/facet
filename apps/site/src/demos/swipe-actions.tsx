export const meta = { title: "SwipeActions", group: "Móvil", desc: "Fila deslizable con acciones a izquierda y derecha. Umbral, swipe largo que ejecuta la primera acción, ratón y táctil. Teclado: flechas abren, Esc cierra, Tab recorre los botones." };
import { useState } from "react";
import { Archive, Check, Pin, Trash2 } from "lucide-react";
import { SwipeActions } from "@facet/react";

const frame = { position: "relative", width: 360, height: "min(640px, calc(100svh - 170px))", maxWidth: "100%", margin: "0 auto", overflow: "hidden", borderRadius: 36, border: "6px solid var(--fx-line-strong)", background: "var(--fx-bg)", color: "var(--fx-fg)", transform: "translateZ(0)", textAlign: "left" } as const;
const MAILS = [
  { id: 1, from: "Lucía Ferrer", subj: "Presupuesto del trimestre", t: "09:41" }, { id: 2, from: "Stripe", subj: "Tu pago de noviembre se ha liquidado", t: "08:12" },
  { id: 3, from: "Marcos Ibáñez", subj: "¿Comemos el jueves?", t: "ayer" }, { id: 4, from: "GitHub", subj: "Revisión solicitada en facet#212", t: "ayer" }, { id: 5, from: "Ana Pons", subj: "Contrato firmado", t: "lun" },
];
export default function Demo() {
  const [mails, setMails] = useState(MAILS), [log, setLog] = useState("Desliza una fila (o enfócala y usa las flechas).");
  const drop = (id: number, what: string) => () => { setLog(what); setMails((m) => m.filter((x) => x.id !== id)); };
  return (
    <div style={frame}>
      <div style={{ padding: "18px 16px 8px" }}><h3 style={{ margin: 0 }}>Bandeja</h3><p className="fx-muted" style={{ margin: "4px 0 0", fontSize: ".85em" }} aria-live="polite">{log}</p></div>
      {mails.length === 0 && <p className="fx-muted" style={{ padding: 24 }}>Bandeja vacía.</p>}
      {mails.map((m) => (
        <SwipeActions key={m.id} label={`${m.from}: ${m.subj}`}
          leading={[{ id: "pin", label: "Fijar", icon: <Pin />, tone: "accent", onSelect: () => setLog(`Fijado: ${m.subj}`) }, { id: "ok", label: "Leído", icon: <Check />, tone: "ok", onSelect: () => setLog("Marcado como leído") }]}
          trailing={[{ id: "del", label: "Borrar", icon: <Trash2 />, tone: "danger", onSelect: drop(m.id, `Borrado: ${m.subj}`) }, { id: "arc", label: "Archivar", icon: <Archive />, tone: "neutral", onSelect: drop(m.id, `Archivado: ${m.subj}`) }]}>
          <div style={{ padding: "12px 16px", borderBottom: "var(--fx-bw) solid var(--fx-line)", display: "grid", gap: 2 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><b>{m.from}</b><span className="fx-muted" style={{ fontSize: ".8em" }}>{m.t}</span></div>
            <span className="fx-muted" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.subj}</span>
          </div>
        </SwipeActions>
      ))}
    </div>
  );
}
