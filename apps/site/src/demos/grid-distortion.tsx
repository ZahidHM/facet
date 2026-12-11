export const meta = { title: "Grid Distortion · rejilla", group: "Fondos", desc: "Rejilla que se deforma como una lente elástica alrededor del puntero. WebGL." };
import { GridDistortion } from "@facet/react";
export default function Demo() { return (<div className="s-bgstage"><GridDistortion /><b className="fx-display fx-h3" style={{ position: "relative" }}>GridDistortion</b></div>); }
