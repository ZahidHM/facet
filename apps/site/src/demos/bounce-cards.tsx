export const meta = { title: "BounceCards · tarjetas que rebotan", group: "Contenedores", desc: "Abanico de tarjetas; al pasar el puntero se abren y rebotan con resorte." };
import { BounceCards } from "@facet/react";

const t = ["Diseño", "Código", "Datos", "Voz", "Mapas"];
export default function Demo() {
  return (
    <BounceCards height={250}>
      {t.map((x, i) => (
        <div key={x} className="fx-card" style={{ display: "grid", placeItems: "start", padding: 10, background: `color-mix(in oklab, var(--fx-accent) ${16 + i * 9}%, var(--fx-card))` }}>
          <b className="fx-display" style={{ fontSize: 15 }}>{x}</b>
        </div>
      ))}
    </BounceCards>
  );
}
