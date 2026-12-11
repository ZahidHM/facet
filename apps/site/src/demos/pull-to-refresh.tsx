export const meta = { title: "PullToRefresh", group: "Móvil", desc: "Tirar para actualizar con resistencia, spinner y háptico. Solo táctil (en escritorio no hace nada, a propósito); respeta el overscroll y espera a la promesa de onRefresh." };
import { useState } from "react";
import { PullToRefresh } from "@facet/react";

const frame = { position: "relative", width: 360, height: "min(640px, calc(100svh - 170px))", maxWidth: "100%", margin: "0 auto", overflow: "hidden", borderRadius: 36, border: "6px solid var(--fx-line-strong)", background: "var(--fx-bg)", color: "var(--fx-fg)", transform: "translateZ(0)", textAlign: "left" } as const;
export default function Demo() {
  const [items, setItems] = useState(["Pedido #1042 enviado", "Pedido #1041 entregado", "Pedido #1040 entregado"]), [n, setN] = useState(1043), [at, setAt] = useState("ahora");
  const refresh = async () => { await new Promise((r) => setTimeout(r, 1400)); setItems((i) => [`Pedido #${n} recibido`, ...i]); setN(n + 1); setAt(new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit", second: "2-digit" })); };
  return (
    <div style={frame}>
      <PullToRefresh onRefresh={refresh}>
        <div style={{ padding: 16 }}>
          <h3 style={{ margin: 0 }}>Pedidos</h3><p className="fx-muted" style={{ margin: "4px 0 12px", fontSize: ".85em" }}>Actualizado: {at}. Tira hacia abajo con el dedo (emulación táctil en escritorio).</p>
          {Array.from({ length: 6 }).flatMap(() => items).slice(0, 18).map((t, i) => <div key={i} className="fx-card" style={{ padding: 14, marginBottom: 8 }}>{t}</div>)}
        </div>
      </PullToRefresh>
    </div>
  );
}
