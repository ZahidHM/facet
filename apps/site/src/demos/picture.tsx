export const meta = { title: "Picture (imagen de borrador)", group: "Datos", desc: "Ilustraciones SVG con los tokens del tema: cambian de paleta con cada tema y sirven hasta tener fotos reales." };
import { Picture, type PictureScene } from "@facet/react";

const S: PictureScene[] = ["peaks", "dunes", "sea", "hills", "city", "arches"];
export default function Demo() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(180px, 100%), 1fr))", gap: 14 }}>
      {S.map((s, i) => <Picture key={s} scene={s} seed={i + 2} label={`Ilustración de borrador: ${s}`} />)}
    </div>
  );
}
