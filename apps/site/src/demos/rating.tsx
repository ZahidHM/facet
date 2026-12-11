export const meta = { title: "Rating", group: "Formularios", desc: "Valoración con estrellas: medias estrellas, solo lectura, teclado (flechas, Inicio, Fin) y tamaños." };
import { useState } from "react";
import { Rating } from "@facet/react";

export default function Demo() {
  const [v, setV] = useState(3.5);
  return (
    <div style={{ display: "grid", gap: 18, justifyItems: "center" }}>
      <div style={{ textAlign: "center" }}><Rating value={v} onChange={setV} allowHalf aria-label="Tu valoración" /><p className="fx-muted">Valoración: {v} de 5 · medias estrellas; clic en la misma para borrar.</p></div>
      <div style={{ textAlign: "center" }}><Rating defaultValue={4} aria-label="Enteras" size="lg" /><p className="fx-muted">Tamaño grande, solo enteras.</p></div>
      <div style={{ textAlign: "center" }}><Rating value={4.5} readOnly aria-label="Nota media" /><span className="fx-muted"> 4,5 · 128 reseñas (solo lectura)</span></div>
      <Rating defaultValue={2} size="sm" disabled aria-label="Deshabilitado" />
    </div>
  );
}
