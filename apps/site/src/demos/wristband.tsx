export const meta = { title: "Wristband · pulsera de acceso", group: "Objetos", desc: "Pulsera de acceso en Tyvek o tela con cierre y marca; el botón la corta por la tira de cierre (estado aria-pressed)." };
import { Wristband } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 22 }}>
      <Wristband label="Festival Sonora · Abono 3 días" holder="Lucía Marín" details="Zona general" code="SN-481-0927" tone="ok" />
      <Wristband variant="tela" tone="accent" label="Backstage" holder="Equipo técnico" details="Viernes y sábado" code="BK-021-5530" cutLabel="Marcar como retirada" />
    </div>
  );
}
