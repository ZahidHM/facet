export const meta = { title: "HoverCard", group: "Contenedores", desc: "Vista previa al pasar el ratón o enfocar con teclado, con retardo de apertura y cierre. El puntero puede entrar en la tarjeta. En táctil, un toque abre y el segundo ejecuta el enlace." };
import { Avatar, Badge, HoverCard } from "@facet/react";

const who = [
  { n: "Lucía Ferrer", r: "Dirección de producto", t: "Lleva el roadmap de pagos desde 2023. Responde en menos de una hora." },
  { n: "Marcos Ibáñez", r: "Ingeniería", t: "Mantiene la integración con bancos. Zona horaria: Madrid." },
];

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14, minHeight: 260, alignContent: "start" }}>
      <div style={{ margin: 0 }}>
        Revisión de {who.map((p, i) => (
          <span key={p.n}>{i > 0 && " y "}
            <HoverCard arrow trigger={<button type="button" className="fx-link" style={{ background: "none", border: 0, padding: 0, font: "inherit", cursor: "pointer", color: "var(--fx-accent)", textDecoration: "underline" }}>{p.n}</button>}
              content={
                <div style={{ display: "flex", gap: 12, width: 280 }}>
                  <Avatar name={p.n} />
                  <div style={{ display: "grid", gap: 6 }}>
                    <strong>{p.n}</strong>
                    <span className="fx-muted">{p.r}</span>
                    <span>{p.t}</span>
                    <span><Badge>En línea</Badge></span>
                  </div>
                </div>} />
          </span>
        ))}
        {" "}antes del viernes.
      </div>
      <p className="fx-muted" style={{ margin: 0 }}>Pasa el ratón (300 ms) o llega con Tab. Sal de la tarjeta y se cierra a los 150 ms; Esc la cierra al instante.</p>
    </div>
  );
}
