export const meta = { title: "Menu y Drawer", group: "Navegación", desc: "Menú desplegable con teclado y panel lateral para el detalle de un registro (en móvil sube desde abajo)." };
import { useState } from "react";
import { Badge, Button, Drawer, Menu, Timeline } from "@facet/react";

export default function Demo() {
  const [open, setOpen] = useState(false), [msg, setMsg] = useState("");
  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <Menu trigger={<>Acciones ▾</>} items={[
        { label: "Ver detalle", kbd: "↵", onSelect: () => setOpen(true) }, { label: "Copiar enlace de pago", onSelect: () => setMsg("Enlace copiado") }, { label: "Reembolsar", disabled: true, onSelect: () => {} }, "sep",
        { label: "Cancelar cobro", danger: true, onSelect: () => setMsg("Cobro cancelado") },
      ]} />
      <span className="fx-muted">{msg}</span>
      <Drawer open={open} onClose={() => setOpen(false)} title="Pago pi_3Qx9" footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cerrar</Button><Button onClick={() => setOpen(false)}>Reembolsar</Button></>}>
        <p className="fx-display" style={{ fontSize: "2rem", margin: "0 0 4px" }}>128,00 €</p><Badge tone="ok">Cobrado</Badge>
        <h4 className="fx-label" style={{ margin: "22px 0 12px" }}>Historial</h4>
        <Timeline items={[
          { title: "Pago cobrado", time: "10:42", tone: "ok", meta: "Visa ···· 4242" },
          { title: "Verificación 3D Secure superada", time: "10:42", tone: "accent" },
          { title: "Intento iniciado", time: "10:41", tone: "accent", body: "Desde el enlace de pago de Casa Ledesma" },
        ]} />
      </Drawer>
    </div>
  );
}
