export const meta = { title: "PillNav · navegación en píldora", group: "Navegación", desc: "Un fondo se desliza hasta el ítem activo. Se desplaza si no cabe en móvil." };
import { PillNav } from "@facet/react";

export default function Demo() {
  return <PillNav items={[{ key: "a", label: "Inicio" }, { key: "b", label: "Producto" }, { key: "c", label: "Precios" }, { key: "d", label: "Blog" }, { key: "e", label: "Contacto" }]} />;
}
