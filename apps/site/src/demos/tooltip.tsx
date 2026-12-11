export const meta = { title: "Tooltip y Toast", group: "Feedback", desc: "Tooltip en CSS puro (hover y foco) y toast presentacional." };
import { useState } from "react";
import { Button, Toast, Tooltip } from "@facet/react";
import { Bell, Check } from "lucide-react";

export default function Demo() {
  const [show, setShow] = useState(true);
  return (
    <div style={{ display: "grid", gap: 16, justifyItems: "center", paddingTop: 34 }}>
      <div style={{ display: "flex", gap: 12 }}>
        <Tooltip text="Guardar cambios"><Button variant="outline">Pasa el cursor</Button></Tooltip>
        <Tooltip text="Notificaciones"><Button size="icon" variant="soft" aria-label="Notificaciones"><Bell size={17} /></Button></Tooltip>
      </div>
      {show ? <Toast icon={<Check size={18} />} title="Proyecto creado" action={<Button size="sm" variant="ghost" onClick={() => setShow(false)}>Cerrar</Button>}>Ya puedes invitar a tu equipo.</Toast> : <Button size="sm" variant="soft" onClick={() => setShow(true)}>Mostrar toast</Button>}
    </div>
  );
}
