export const meta = { title: "DepthText · texto con profundidad", group: "Texto", desc: "Capas apiladas que se desplazan con el puntero y dan relieve al título." };
import { DepthText } from "@facet/react";

export default function Demo() {
  return <div style={{ padding: "20px 0" }}><DepthText><span className="fx-h1" style={{ fontWeight: 800 }}>Profundo</span></DepthText></div>;
}
