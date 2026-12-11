export const meta = { title: "IndexCard · ficha de archivo", group: "Objetos", desc: "Ficha rayada con pestaña, cabecera de línea roja y texto mecanografiado alineado a las líneas." };
import { IndexCard } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "flex-start" }}>
      <IndexCard tab="Fondo local" title="Ferrer i Guàrdia, Francesc" number="Sig. 1873-042">
        <p><b>Fecha:</b> 1909 (copia de 1931)</p>
        <p><b>Soporte:</b> 14 folios, tinta</p>
        <p><b>Origen:</b> legado Roca</p>
        <p><b>Estado:</b> consultable, sala 2</p>
        <p><b>Notas:</b> falta el folio 9</p>
      </IndexCard>
      <IndexCard tab="Ingredientes" title="Salsa de tomate de la abuela" number="n.º 17">
        <p>1 kg tomate maduro</p><p>1 cebolla pequeña</p><p>Aceite, sal, una pizca de azúcar</p><p>Hervir 40 min a fuego lento</p><p>Se congela bien</p>
      </IndexCard>
    </div>
  );
}
