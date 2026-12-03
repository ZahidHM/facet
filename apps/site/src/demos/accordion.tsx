export const meta = { title: "Accordion", group: "Navegación", desc: "Basado en <details name>: exclusivo, accesible y sin JavaScript de estado." };
import { Accordion } from "@facet/react";

export default function Demo() {
  return (
    <Accordion items={[
      { title: "¿Funciona con mi framework?", content: "Los componentes React usan clases fx-* de un CSS puro; en Ant Design y shadcn se exporta el tema." },
      { title: "¿Puedo crear mi propio tema?", content: "Sí: un tema son solo datos (colores, radios, tipografía, densidad, movimiento)." },
      { title: "¿Hay modo claro y oscuro?", content: "Cada plantilla define su esquema; 4 son claras y 5 oscuras." },
    ]} />
  );
}
