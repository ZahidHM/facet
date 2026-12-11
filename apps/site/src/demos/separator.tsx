export const meta = { title: "Separator · divisor", group: "Contenedores", desc: "Divisor horizontal o vertical, con etiqueta central opcional. Semántico (role separator) o decorativo." };
import { Separator } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ width: "min(100%, 420px)" }}>
      <p>Continuar con tu cuenta</p>
      <Separator label="o" />
      <p className="fx-muted">Sin etiqueta:</p>
      <Separator />
      <Separator label="Más recientes" />
      <div style={{ display: "flex", alignItems: "center", height: 28, gap: 4 }}>Inicio <Separator orientation="vertical" /> Blog <Separator orientation="vertical" /> Contacto</div>
    </div>
  );
}
