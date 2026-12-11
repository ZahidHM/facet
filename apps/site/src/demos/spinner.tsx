export const meta = { title: "Spinner · indicador", group: "Feedback", desc: "Indicador de actividad sin duración conocida." };
import { Spinner } from "@facet/react";

export default function Demo() {
  return <div style={{ display: "flex", gap: 12, alignItems: "center" }}><Spinner /><span className="fx-muted">Sincronizando…</span></div>;
}
