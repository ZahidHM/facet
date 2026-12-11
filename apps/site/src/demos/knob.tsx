export const meta = { title: "Knob", group: "Gestos", desc: "Dial rotatorio: arrastra en círculo, rueda con foco, flechas, Re Pág y Home/End. Con paso fijo hace tic háptico." };
import { Knob } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "flex", gap: 40, flexWrap: "wrap", alignItems: "flex-start" }}>
      <Knob label="Volumen" defaultValue={62} format={(v) => `${Math.round(v)} %`} />
      <Knob label="Temperatura" min={16} max={30} step={0.5} snap defaultValue={21.5} format={(v) => `${v.toFixed(1).replace(".", ",")} °C`} size={148} />
      <Knob label="Intensidad" min={1} max={5} step={1} snap defaultValue={3} size={96} />
      <Knob label="Desactivado" defaultValue={40} disabled size={96} />
    </div>
  );
}
