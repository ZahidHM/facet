export const meta = { title: "Alert", group: "Feedback", desc: "Cuatro tonos con título; role=alert solo para errores." };
import { Alert } from "@facet/react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14, width: "100%", maxWidth: 640, textAlign: "left", justifyItems: "stretch" }}>
      <Alert icon={<Info size={18} />} title="Novedad">Ya puedes exportar temas a Ant Design.</Alert>
      <Alert tone="ok" icon={<CheckCircle2 size={18} />} title="Guardado">Los cambios se aplicaron.</Alert>
      <Alert tone="warn" icon={<AlertTriangle size={18} />} title="Cuidado">Tu prueba termina en 3 días.</Alert>
      <Alert tone="bad" icon={<XCircle size={18} />} title="Error">No se pudo conectar con el servidor.</Alert>
    </div>
  );
}
