export const meta = { title: "StickerPeel", group: "Gestos", desc: "Pegatina con una esquina que se despega al acercar el puntero; arrástrala o pulsa la esquina para quitarla y revelar lo de debajo. Botón para volver a pegarla." };
import { StickerPeel } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ maxWidth: 380 }}>
      <StickerPeel
        sticker={<div style={{ height: "100%", display: "grid", placeItems: "center", textAlign: "center", padding: 20, background: "var(--fx-accent)", color: "var(--fx-bg)" }}><div><b style={{ fontSize: "2em", fontFamily: "var(--fx-font-display)", lineHeight: 1 }}>-20 %</b><br />en tu primer pedido</div></div>}>
        <div><span className="fx-muted">Tu código</span><br /><b style={{ fontSize: "1.8em", fontFamily: "var(--fx-font-display)" }}>BIENVENIDA20</b><br /><span className="fx-muted">Válido hasta el 31 de mayo</span></div>
      </StickerPeel>
    </div>
  );
}
