export const meta = { title: "GooeyNav · navegación gooey", group: "Navegación", desc: "El indicador se estira como una gota y suelta partículas al elegir." };
import { GooeyNav } from "@facet/react";

export default function Demo() {
  return <GooeyNav items={[{ key: "a", label: "Inicio" }, { key: "b", label: "Estudio" }, { key: "c", label: "Obra" }, { key: "d", label: "Contacto" }]} />;
}
