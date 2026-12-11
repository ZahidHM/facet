export const meta = { title: "Resizable · paneles", group: "Contenedores", desc: "Paneles que se redimensionan arrastrando el asa o con teclado (←/→, Mayús = paso grande, Inicio/Fin). Respetan mínimos y máximos, doble clic restablece, y el tamaño se puede persistir." };
import { Resizable } from "@facet/react";

const P = ({ t, d }: { t: string; d: string }) => <div style={{ padding: 16 }}><b>{t}</b><p className="fx-muted" style={{ margin: "6px 0 0" }}>{d}</p></div>;
export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ height: 220 }}>
        <Resizable persistKey="fx-demo-resizable" panels={[
          { id: "a", defaultSize: 25, minSize: 15, maxSize: 40, children: <P t="Carpetas" d="Entre 15 % y 40 %." /> },
          { id: "b", defaultSize: 75, minSize: 30, children: <P t="Contenido" d="Foco en el asa y usa las flechas." /> },
        ]} />
      </div>
      <div style={{ height: 260 }}>
        <Resizable direction="vertical" panels={[
          { id: "c", defaultSize: 60, children: <P t="Editor" d="Disposición vertical." /> },
          { id: "d", children: <P t="Consola" d="Doble clic en el asa para restablecer." /> },
        ]} />
      </div>
    </div>
  );
}
