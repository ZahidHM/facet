export const meta = { title: "Fab · SpeedDial", group: "Móvil", desc: "Botón de acción flotante que se pliega a icono al bajar y se extiende al subir, y SpeedDial con abanico de acciones, Esc y flechas." };
import { useRef, useState } from "react";
import { Camera, FileText, ImagePlus, Pencil } from "lucide-react";
import { Fab, Segmented, SpeedDial } from "@facet/react";

const frame = { position: "relative", width: 360, height: "min(640px, calc(100svh - 170px))", maxWidth: "100%", margin: "0 auto", overflow: "hidden", borderRadius: 36, border: "6px solid var(--fx-line-strong)", background: "var(--fx-bg)", color: "var(--fx-fg)", transform: "translateZ(0)", textAlign: "left" } as const;
export default function Demo() {
  const sc = useRef<HTMLDivElement>(null), [kind, setKind] = useState<"fab" | "dial">("fab"), [log, setLog] = useState("");
  const say = (t: string) => () => setLog(t);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 16 }}>
      <Segmented label="Tipo" value={kind} onChange={setKind} items={[{ id: "fab", label: "Extendido al scroll" }, { id: "dial", label: "SpeedDial" }]} />
      <div style={frame}>
        <div ref={sc} style={{ height: "100%", overflowY: "auto", padding: 16 }}>
          <h3 style={{ margin: 0 }}>Notas</h3><p className="fx-muted" style={{ fontSize: ".85em" }}>{log || "Baja por la lista: el botón se pliega; sube y se extiende."}</p>
          {Array.from({ length: 24 }, (_, i) => <div key={i} className="fx-card" style={{ padding: 14, marginBottom: 8 }}>Nota {i + 1}</div>)}
        </div>
        {kind === "fab"
          ? <Fab contained scrollRef={sc} icon={<Pencil />} label="Nueva nota" onClick={say("Nueva nota")} />
          : <SpeedDial contained label="Crear" actions={[{ id: "t", label: "Texto", icon: <FileText />, onSelect: say("Texto") }, { id: "i", label: "Imagen", icon: <ImagePlus />, onSelect: say("Imagen") }, { id: "c", label: "Cámara", icon: <Camera />, onSelect: say("Cámara") }]} />}
      </div>
    </div>
  );
}
