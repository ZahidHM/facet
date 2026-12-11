export const meta = { title: "NavigationMenu · mega-menú", group: "Navegación", desc: "Menú con paneles de contenido. Se abre al pasar el ratón, con foco, clic o ↓; el panel se redimensiona y la flecha viaja entre triggers. ←/→ cambian de trigger, Esc cierra y devuelve el foco." };
import { useState } from "react";
import { NavigationMenu, NavigationMenuLink } from "@facet/react";

export default function Demo() {
  const [last, setLast] = useState("");
  const L = (t: string, d: string) => <NavigationMenuLink title={t} description={d} onClick={() => setLast(t)} />;
  return (
    <div style={{ minHeight: 440, display: "grid", alignContent: "start", gap: 16 }}>
      <NavigationMenu items={[
        { id: "prod", label: "Producto", content: <div style={{ width: 400, maxWidth: "calc(100vw - 36px)", display: "grid", gap: 2 }}>{L("Cobros", "Acepta tarjetas y transferencias en minutos.")}{L("Facturación", "Facturas recurrentes y cobro automático.")}{L("Informes", "Ingresos, conciliación y exportaciones.")}</div> },
        { id: "res", label: "Recursos", content: <div style={{ width: 520, maxWidth: "calc(100vw - 36px)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: 2 }}>{L("Documentación", "Guías y referencia de la API.")}{L("Plantillas", "Pantallas listas para copiar.")}{L("Blog", "Novedades y casos de uso.")}{L("Estado", "Disponibilidad en tiempo real.")}</div> },
        { id: "emp", label: "Empresa", content: <div style={{ width: 260, display: "grid" }}>{L("Equipo", "Quiénes somos.")}{L("Empleo", "Posiciones abiertas.")}</div> },
        { id: "precios", label: "Precios", onClick: () => setLast("Precios") },
      ]} />
      <p className="fx-muted">{last ? `Elegiste: ${last}` : "Prueba con teclado: Tab hasta «Producto», ↓ para entrar al panel, → para pasar al siguiente."}</p>
    </div>
  );
}
