export const meta = { title: "Skeleton · esqueleto de carga", group: "Feedback", desc: "Marcadores con brillo mientras llega el contenido." };
import { Skeleton } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center", width: "100%", maxWidth: 360 }}>
      <Skeleton style={{ width: 44, height: 44, borderRadius: "50%", flex: "none" }} />
      <div style={{ display: "grid", gap: 8, flex: 1 }}><Skeleton style={{ height: 12, width: "60%" }} /><Skeleton style={{ height: 12, width: "90%" }} /></div>
    </div>
  );
}
