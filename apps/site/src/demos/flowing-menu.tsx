export const meta = { title: "FlowingMenu · menú fluido", group: "Navegación", desc: "Filas enormes: una banda con el texto repetido entra desde el lado por donde llega el puntero." };
import { FlowingMenu } from "@facet/react";

export default function Demo() {
  return <div style={{ width: "100%" }}><FlowingMenu items={["Proyectos", "Estudio", "Prensa", "Contacto"].map((l) => ({ key: l, label: l }))} /></div>;
}
