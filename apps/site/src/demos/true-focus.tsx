export const meta = { title: "TrueFocus · foco en la palabra", group: "Texto", desc: "Un marco enfoca una palabra tras otra y desenfoca el resto. Con `manual`, sigue al puntero." };
import { TrueFocus } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <TrueFocus text="Diseño con foco y detalle" />
      <TrueFocus manual text="Pasa el puntero por aquí" />
    </div>
  );
}
