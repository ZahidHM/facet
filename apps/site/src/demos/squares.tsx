export const meta = { title: "Squares · cuadrícula", group: "Fondos", desc: "Cuadrícula de cuadrados que se desplaza en diagonal; el cuadrado bajo el puntero se ilumina con estela. WebGL." };
import { Squares } from "@facet/react";
export default function Demo() { return (<div className="s-bgstage"><Squares /><b className="fx-display fx-h3" style={{ position: "relative" }}>Squares</b></div>); }
