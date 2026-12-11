export const meta = { title: "MobileTopBar", group: "Móvil", desc: "Barra superior estilo iOS: título grande que al hacer scroll se pliega al título centrado y la barra gana fondo difuminado y línea." };
import { ChevronLeft, Plus } from "lucide-react";
import { MobileTopBar } from "@facet/react";

const frame = { position: "relative", width: 360, height: "min(640px, calc(100svh - 170px))", maxWidth: "100%", margin: "0 auto", overflow: "hidden", borderRadius: 36, border: "6px solid var(--fx-line-strong)", background: "var(--fx-bg)", color: "var(--fx-fg)", transform: "translateZ(0)", textAlign: "left" } as const;
export default function Demo() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)" }}><div style={frame}>
      <div style={{ height: "100%", overflowY: "auto" }}>
        <MobileTopBar title="Ajustes" leading={<button className="fx-btn" style={{ border: 0, background: "none", boxShadow: "none" }} aria-label="Atrás"><ChevronLeft /></button>} trailing={<button className="fx-btn" style={{ border: 0, background: "none", boxShadow: "none" }} aria-label="Añadir"><Plus /></button>} />
        <div style={{ padding: "0 16px 24px", display: "grid", gap: 8 }}>
          {Array.from({ length: 20 }, (_, i) => <div key={i} className="fx-card" style={{ padding: 14 }}>Opción {i + 1}</div>)}
        </div>
      </div>
    </div></div>
  );
}
