export const meta = { title: "CardSwap · tarjetas que se intercambian", group: "Contenedores", desc: "Perspectiva 3D: la tarjeta de delante cae y pasa al fondo sola. Se pausa al pasar el puntero y fuera de pantalla." };
import { CardSwap } from "@facet/react";

const t = [["Reservas", "Agenda y confirma sin llamadas"], ["Pagos", "Cobra en segundos"], ["Reportes", "Cifras claras cada lunes"]];
export default function Demo() {
  return (
    <CardSwap width={360} height={230}>
      {t.map(([a, b], i) => (
        <div key={a} className="fx-card" style={{ padding: 20, display: "grid", alignContent: "end", background: `color-mix(in oklab, var(--fx-accent) ${12 + i * 10}%, var(--fx-card))` }}>
          <b className="fx-display" style={{ fontSize: 24 }}>{a}</b><span className="fx-muted">{b}</span>
        </div>
      ))}
    </CardSwap>
  );
}
