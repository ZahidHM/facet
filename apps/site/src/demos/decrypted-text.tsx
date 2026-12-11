export const meta = { title: "DecryptedText · texto descifrado", group: "Texto", desc: "Se revela de izquierda a derecha desde símbolos aleatorios: al verse, o al pasar el puntero." };
import { DecryptedText } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <DecryptedText className="fx-h3">Acceso concedido al sistema</DecryptedText>
      <DecryptedText on="hover" className="fx-muted">Pasa el puntero para descifrar este mensaje</DecryptedText>
    </div>
  );
}
