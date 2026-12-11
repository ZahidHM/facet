export const meta = { title: "Dither · ondas tramadas", group: "Fondos", desc: "Ondas de ruido tramadas en pocos niveles de color que el puntero borra. WebGL." };
import { Dither } from "@facet/react";
export default function Demo() { return (<div className="s-bgstage"><Dither /><b className="fx-display fx-h3" style={{ position: "relative" }}>Dither</b></div>); }
