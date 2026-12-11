export const meta = { title: "ToggleGroup", group: "Acciones", desc: "Botones segmentados: selección única (grupo radio) o múltiple (aria-pressed), con iconos y foco itinerante con flechas." };
import { useState } from "react";
import { ToggleGroup } from "@facet/react";
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Underline } from "lucide-react";

export default function Demo() {
  const [vista, setVista] = useState<string | null>("mes");
  const [est, setEst] = useState<string[]>(["b"]);
  return (
    <div style={{ display: "grid", gap: 18, justifyItems: "center" }}>
      <div><ToggleGroup aria-label="Periodo" value={vista} onChange={setVista} items={[{ value: "dia", label: "Día" }, { value: "sem", label: "Semana" }, { value: "mes", label: "Mes" }, { value: "ano", label: "Año", disabled: true }]} /><p className="fx-muted">Única: {vista}. Flechas mueven y seleccionan.</p></div>
      <div><ToggleGroup type="multiple" aria-label="Estilo" value={est} onChange={setEst} items={[{ value: "b", icon: <Bold />, "aria-label": "Negrita" }, { value: "i", icon: <Italic />, "aria-label": "Cursiva" }, { value: "u", icon: <Underline />, "aria-label": "Subrayado" }]} /><p className="fx-muted">Múltiple: {est.join(", ") || "ninguno"}.</p></div>
      <ToggleGroup aria-label="Alineación" size="sm" deselectable defaultValue="l" items={[{ value: "l", icon: <AlignLeft />, label: "Izq." }, { value: "c", icon: <AlignCenter />, label: "Centro" }, { value: "r", icon: <AlignRight />, label: "Der." }]} />
      <ToggleGroup aria-label="Ancho completo" block defaultValue="a" items={[{ value: "a", label: "Todos" }, { value: "b", label: "Activos" }, { value: "c", label: "Archivados" }]} />
    </div>
  );
}
