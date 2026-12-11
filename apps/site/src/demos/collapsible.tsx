export const meta = { title: "Collapsible · bloque plegable", group: "Contenedores", desc: "Un bloque que se pliega con animación de altura. Controlado o no, con estado deshabilitado; el contenido plegado queda fuera del orden de tabulación." };
import { useState } from "react";
import { Collapsible, Separator } from "@facet/react";

export default function Demo() {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ width: "min(100%, 420px)", display: "grid", gap: 6 }}>
      <Collapsible open={open} onOpenChange={setOpen} trigger={<>3 repositorios con cambios · {open ? "ocultar" : "mostrar"}</>}>
        <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6 }}><li>facet/core</li><li>facet/react</li><li>facet/cli <a className="fx-link" href="https://example.com">abrir</a></li></ul>
      </Collapsible>
      <Separator />
      <Collapsible trigger="Opciones avanzadas"><p className="fx-muted">Cerrado por defecto. Los enlaces de dentro no reciben foco hasta abrir.</p></Collapsible>
      <Separator />
      <Collapsible trigger="Bloqueado" disabled><p>No se ve.</p></Collapsible>
    </div>
  );
}
