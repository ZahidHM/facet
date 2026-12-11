export const meta = { title: "Popover", group: "Contenedores", desc: "Capa anclada a un disparador con contenido arbitrario. El foco entra, Esc y clic fuera cierran y el foco vuelve. Se voltea si no cabe y admite flecha." };
import { useState } from "react";
import { Button, Input, Popover } from "@facet/react";

export default function Demo() {
  const [name, setName] = useState("Cobros de marzo");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", minHeight: 260 }}>
      <Popover trigger={<Button variant="outline">Renombrar</Button>} label="Renombrar informe" content={({ close }) => (
        <form style={{ display: "grid", gap: 10, width: 260 }} onSubmit={(e) => { e.preventDefault(); close(); }}>
          <strong>Nombre del informe</strong>
          <Input value={name} onChange={(e) => setName(e.target.value)} aria-label="Nombre" />
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button type="button" variant="ghost" size="sm" onClick={close}>Cancelar</Button>
            <Button type="submit" size="sm">Guardar</Button>
          </div>
        </form>
      )} />
      <Popover arrow trigger={<Button variant="soft">Con flecha</Button>} content={<p style={{ margin: 0, maxWidth: 240 }}>La flecha apunta al centro del disparador, venga la capa por arriba, abajo o un lado.</p>} />
      <Popover arrow placement="top" trigger={<Button variant="soft">Hacia arriba</Button>} content={<p style={{ margin: 0 }}>Se abre encima del botón.</p>} />
      <Popover arrow placement="right" trigger={<Button variant="soft">A la derecha</Button>} content={<p style={{ margin: 0 }}>Y a un lado.</p>} />
      <p className="fx-muted" style={{ flexBasis: "100%", margin: 0 }}>Nombre actual: {name}. Prueba Tab dentro, Esc, y abrir cerca del borde para ver el volteo.</p>
    </div>
  );
}
