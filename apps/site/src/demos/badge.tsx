export const meta = { title: "Badge", group: "Datos", desc: "Tonos semánticos en tres estilos: suave, sólido y contorno." };
import { Badge } from "@facet/react";

export default function Demo() {
  const tones = ["neutral", "accent", "ok", "warn", "bad"] as const;
  return (
    <div style={{ display: "grid", gap: 12 }}>
      {(["soft", "solid", "outline"] as const).map((v) => (
        <div key={v} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {tones.map((t) => <Badge key={t} tone={t} variant={v} dot={v === "soft"}>{t}</Badge>)}
        </div>
      ))}
    </div>
  );
}
