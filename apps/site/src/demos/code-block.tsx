export const meta = { title: "CodeBlock", group: "Texto", desc: "Bloque de código con nombre de archivo y botón Copiar." };
import { CodeBlock } from "@facet/react";

export default function Demo() {
  return <CodeBlock filename="cobro.ts" code={`const pago = await facet.cobros.crear({\n  importe: 12800,\n  moneda: "eur",\n});`} />;
}
