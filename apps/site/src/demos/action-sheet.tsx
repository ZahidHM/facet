export const meta = { title: "ActionSheet", group: "Móvil", desc: "Lista de acciones con «Cancelar» separado, tono peligro, flechas y Esc. En móvil se ancla abajo con safe-area; en escritorio es un diálogo centrado." };
import { useState } from "react";
import { ActionSheet, Button } from "@facet/react";

export default function Demo() {
  const [open, setOpen] = useState(false), [last, setLast] = useState("");
  const pick = (t: string) => () => setLast(t);
  return (
    <div>
      <div style={{ padding: 24, display: "grid", gap: 12, justifyItems: "center" }}>
        <h3 style={{ margin: 0 }}>Foto de vacaciones.jpg</h3>
        <Button onClick={() => setOpen(true)}>Opciones</Button>
        <p className="fx-muted" style={{ margin: 0 }}>{last ? `Elegiste: ${last}` : "Sin acción todavía."}</p>
      </div>
      <ActionSheet open={open} onOpenChange={setOpen} title="Foto de vacaciones.jpg" message="Elige qué hacer con este archivo."
        actions={[
          { label: "Compartir", onSelect: pick("Compartir") }, { label: "Duplicar", onSelect: pick("Duplicar") }, { label: "Mover a álbum…", onSelect: pick("Mover") },
          { label: "Bloqueada por el administrador", disabled: true }, { label: "Eliminar", tone: "danger", onSelect: pick("Eliminar") },
        ]} />
    </div>
  );
}
