export const meta = { title: "Banner · aviso de anuncio", group: "Feedback", desc: "Aviso de ancho completo con acción y cierre. Cinco tonos; los de aviso y error se anuncian como alerta. Con persistKey recuerda que el usuario lo cerró." };
import { useState } from "react";
import { Banner, Button } from "@facet/react";

export default function Demo() {
  const [n, setN] = useState(0);
  return (
    <div style={{ display: "grid", gap: 12, width: "100%", maxWidth: 760, textAlign: "left", justifyItems: "stretch" }} key={n}>
      <Banner action={<Button size="sm" variant="outline">Ver novedades</Button>}><b>Facet 0.2</b> ya está disponible: sidebar, mega-menú y árbol.</Banner>
      <Banner tone="warn" action={<Button size="sm" variant="outline">Renovar</Button>}>Tu prueba termina en 3 días.</Banner>
      <Banner tone="bad" dismissible={false}>No se pudo conectar con el procesador de pagos. Reintentando…</Banner>
      <Banner tone="ok" persistKey="fx-demo-banner">Pago recibido. Este aviso recuerda que lo cerraste.</Banner>
      <Banner tone="neutral">Mantenimiento programado el domingo a las 02:00.</Banner>
      <Button variant="ghost" style={{ justifySelf: "center" }} onClick={() => { try { localStorage.removeItem("fx-demo-banner"); } catch { /* */ } setN(n + 1); }}>Restablecer avisos</Button>
    </div>
  );
}
