export const meta = { title: "AlertDialog", group: "Feedback", desc: "Confirmación sobre <dialog>: foco inicial en Cancelar, Esc cancela, el fondo no cierra. Tono peligro, acciones asíncronas con carga y versión con promesa (useAlertDialog)." };
import { useState } from "react";
import { AlertDialog, Button, useAlertDialog } from "@facet/react";

export default function Demo() {
  const [log, setLog] = useState("—"), { confirm, dialog } = useAlertDialog();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
      <AlertDialog trigger={<Button variant="danger">Eliminar cuenta</Button>} tone="danger" title="¿Eliminar la cuenta?"
        description="Se borrarán los cobros, clientes y facturas. Esta acción no se puede deshacer." confirmLabel="Eliminar definitivamente"
        onConfirm={() => new Promise((r) => setTimeout(() => { setLog("Cuenta eliminada (simulado, 1,2 s)"); r(null); }, 1200))} onCancel={() => setLog("Cancelado")} />
      <AlertDialog trigger={<Button variant="outline">Publicar cambios</Button>} title="¿Publicar ahora?" description="Los clientes verán la nueva tarifa de inmediato."
        confirmLabel="Publicar" onConfirm={() => setLog("Publicado")} onCancel={() => setLog("Cancelado")} />
      <Button variant="soft" onClick={async () => setLog((await confirm({ title: "¿Descartar borrador?", description: "Perderás los cambios sin guardar.", tone: "danger", confirmLabel: "Descartar" })) ? "Borrador descartado" : "Borrador conservado")}>Con promesa</Button>
      {dialog}
      <p className="fx-muted" style={{ flexBasis: "100%", margin: 0 }}>Resultado: {log}</p>
    </div>
  );
}
