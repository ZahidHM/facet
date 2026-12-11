export const meta = { title: "TextCursor · estela de texto", group: "Texto", desc: "Al mover el puntero por el área deja una estela de palabras que se desvanece." };
import { TextCursor } from "@facet/react";

export default function Demo() {
  return (
    <TextCursor text={["Facet", "tema", "estilo", "detalle"]} className="fx-card">
      <span className="fx-muted">Mueve el puntero aquí dentro</span>
    </TextCursor>
  );
}
