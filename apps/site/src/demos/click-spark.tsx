export const meta = { title: "ClickSpark · chispas al clic", group: "Efectos", desc: "Cada clic o toque lanza una ráfaga de chispas desde ese punto." };
import { ClickSpark } from "@facet/react";

export default function Demo() {
  return (
    <ClickSpark style={{ width: "100%", minHeight: 160, display: "grid", placeItems: "center", border: "var(--fx-bw) dashed var(--fx-line-strong)", borderRadius: "var(--fx-r-card)" }}>
      <span className="fx-muted">Haz clic o toca en cualquier lugar</span>
    </ClickSpark>
  );
}
