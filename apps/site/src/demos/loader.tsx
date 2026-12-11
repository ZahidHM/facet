export const meta = { title: "Loader · indicadores de carga", group: "Feedback", desc: "10 formas (ring, dots, bars, pulse, orbit, wave, grid, square, dna, bounce) con los colores del tema." };
import { Loader, LOADERS } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(84px, 100%), 1fr))", gap: 22, width: "100%" }}>
      {LOADERS.map((v) => <div key={v} style={{ display: "grid", justifyItems: "center", gap: 10 }}><Loader variant={v} /><small className="fx-muted">{v}</small></div>)}
    </div>
  );
}
