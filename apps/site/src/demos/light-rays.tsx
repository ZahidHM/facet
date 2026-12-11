export const meta = { title: "Light Rays · rayos de luz", group: "Fondos", desc: "Rayos de luz volumétricos con bruma que nacen de un borde y reaccionan al puntero. WebGL." };
import { LightRays } from "@facet/react";
export default function Demo() { return (<div className="s-bgstage"><LightRays /><b className="fx-display fx-h3" style={{ position: "relative" }}>Light Rays</b></div>); }
