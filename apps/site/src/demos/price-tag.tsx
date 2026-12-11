export const meta = { title: "PriceTag · etiqueta de precio", group: "Objetos", desc: "Etiqueta con ojal y cordón que se balancea al pasar el ratón; precio tabular con céntimos y precio anterior tachado." };
import { PriceTag } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "flex-start" }}>
      <PriceTag name="Chaqueta de lana merino" note="Talla M · Ref. 4471-02" price={189} code="4471-02" />
      <PriceTag name="Zapatillas de cuero" note="Talla 42 · Rebajas de invierno" price={79.9} oldPrice={129.9} badge="−38 %" tone="bad" code="ZP-4207" />
      <PriceTag name="Cafetera italiana" note="3 tazas · Aluminio" price={24.5} tone="ok" code="CF-0031" />
    </div>
  );
}
