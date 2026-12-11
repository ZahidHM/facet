export const meta = { title: "SignaturePad", group: "Gestos", desc: "Firma sobre canvas con trazo suavizado y grosor según velocidad. Deshacer (Ctrl Z), limpiar, descarga PNG/SVG; el campo de nombre es la alternativa accesible." };
import { useState } from "react";
import { SignaturePad, type SignatureValue } from "@facet/react";

export default function Demo() {
  const [v, setV] = useState<SignatureValue | null>(null);
  return (
    <div style={{ display: "grid", gap: 14, width: "100%", maxWidth: 520, textAlign: "left" }}>
      <p style={{ margin: 0 }}>Contrato de alquiler, Calle Mayor 12, 3.º B. Firmo en Madrid a 14 de marzo.</p>
      <SignaturePad label="Firma aquí" nameLabel="Nombre y apellidos" onChange={setV} />
      <p className="fx-muted" style={{ margin: 0 }}>{v && !v.empty ? `Firma recogida${v.name ? ` de ${v.name}` : ""}.` : "Pendiente de firma."}</p>
    </div>
  );
}
