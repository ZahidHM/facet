export const meta = { title: "Progress, Spinner y Skeleton", group: "Feedback", desc: "Estados de carga: barra determinada, indicador y esqueleto con brillo." };
import { useEffect, useState } from "react";
import { Progress, Skeleton, Spinner } from "@facet/react";

export default function Demo() {
  const [v, setV] = useState(20);
  useEffect(() => { const t = setInterval(() => setV((x) => (x >= 100 ? 8 : x + 8)), 900); return () => clearInterval(t); }, []);
  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "grid", gap: 6 }}><span className="fx-muted">Subiendo · {v}%</span><Progress value={v} label="Subida" /></div>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}><Spinner /><span className="fx-muted">Sincronizando…</span></div>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <Skeleton style={{ width: 44, height: 44, borderRadius: "50%" }} />
        <div style={{ display: "grid", gap: 8, flex: 1 }}><Skeleton style={{ height: 12, width: "60%" }} /><Skeleton style={{ height: 12, width: "90%" }} /></div>
      </div>
    </div>
  );
}
