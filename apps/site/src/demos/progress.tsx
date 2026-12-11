export const meta = { title: "Progress · barra de progreso", group: "Feedback", desc: "Barra determinada con etiqueta accesible." };
import { useEffect, useState } from "react";
import { Progress } from "@facet/react";

export default function Demo() {
  const [v, setV] = useState(20);
  useEffect(() => { const t = setInterval(() => setV((x) => (x >= 100 ? 8 : x + 8)), 900); return () => clearInterval(t); }, []);
  return <div style={{ display: "grid", gap: 8, width: "100%", maxWidth: 420, textAlign: "left" }}><span className="fx-muted">Subiendo · {v}%</span><Progress value={v} label="Subida" /></div>;
}
