export const meta = { title: "Tour · onboarding", group: "Feedback", desc: "Recorrido guiado: resalta un elemento recortando el fondo y muestra un popover con pasos. Siguiente/Anterior/Omitir, ←/→ y Esc, foco atrapado y devuelto. Un paso sin objetivo sale centrado." };
import { useState } from "react";
import { Badge, Button, Input, Tour } from "@facet/react";

export default function Demo() {
  const [open, setOpen] = useState(false), [why, setWhy] = useState("");
  return (
    <div style={{ display: "grid", gap: 16, justifyItems: "center" }}>
      <Button onClick={() => { setWhy(""); setOpen(true); }}>Iniciar recorrido</Button>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <Input id="tour-search" placeholder="Buscar clientes" aria-label="Buscar clientes" />
        <Button id="tour-new" variant="outline">Nuevo cobro</Button>
        <Badge id="tour-status" tone="ok">En vivo</Badge>
      </div>
      <p className="fx-muted">{why ? `Terminó: ${why}` : "El recorrido bloquea la página mientras está abierto."}</p>
      <Tour open={open} onClose={(r) => { setOpen(false); setWhy(r === "finish" ? "completado" : r === "skip" ? "omitido" : "cerrado con Esc"); }} steps={[
        { title: "Bienvenido", content: "Te enseñamos lo esencial en tres pasos." },
        { target: "#tour-search", title: "Busca rápido", content: "Encuentra clientes por nombre o correo." },
        { target: "#tour-new", title: "Cobra en un clic", content: "Crea un cobro desde aquí.", placement: "bottom-start" },
        { target: "#tour-status", title: "Estado de la cuenta", content: "Verde significa que recibes pagos.", placement: "right" },
      ]} />
    </div>
  );
}
