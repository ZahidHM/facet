export const meta = { title: "Island · isla dinámica", group: "Especiales", desc: "Pastilla que se expande con resorte. Aquí, un reproductor; pulsa para abrir y Esc para cerrar." };
import { useState } from "react";
import { Island } from "@facet/react";
import { Music2, Pause, Play, SkipForward } from "lucide-react";

export default function Demo() {
  const [playing, setPlaying] = useState(true);
  return (
    <div style={{ minHeight: 150, paddingTop: 8 }}>
      <Island
        compact={<span style={{ display: "flex", alignItems: "center", gap: 8, width: "100%" }}><Music2 size={15} /><span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{playing ? "Reproduciendo" : "En pausa"}</span><span style={{ width: 7, height: 7, borderRadius: "50%", background: playing ? "var(--fx-ok)" : "#888" }} /></span>}
        expanded={
          <div style={{ display: "grid", gap: 10, width: "100%" }}>
            <div><div style={{ fontWeight: 700 }}>Midnight Drive</div><div style={{ fontSize: 12, opacity: 0.7 }}>Facet Sessions · 3:24</div></div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <button type="button" aria-label={playing ? "Pausar" : "Reproducir"} onClick={() => setPlaying(!playing)} style={{ width: 38, height: 38, borderRadius: "50%", border: 0, background: "#fff", color: "#000", display: "grid", placeItems: "center", cursor: "pointer" }}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>
              <button type="button" aria-label="Siguiente" style={{ width: 38, height: 38, borderRadius: "50%", border: 0, background: "rgba(255,255,255,.14)", color: "#fff", display: "grid", placeItems: "center", cursor: "pointer" }}><SkipForward size={17} /></button>
              <div className="fx-progress" style={{ flex: 1 }}><i style={{ width: "42%" }} /></div>
            </div>
          </div>
        } />
    </div>
  );
}
