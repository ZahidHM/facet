export const meta = { title: "PageLoader · pantalla de carga", group: "Feedback", desc: "Splash que se desvanece cuando `show` pasa a false. Aquí contenido en la demo; en tu app usa fixed." };
import { useEffect, useState } from "react";
import { PageLoader } from "@facet/react";

export default function Demo() {
  const [show, setShow] = useState(true);
  useEffect(() => { const t = setTimeout(() => setShow(false), 1800); return () => clearTimeout(t); }, []);
  return (
    <div style={{ position: "relative", width: "100%", height: 220, overflow: "hidden", borderRadius: "var(--fx-r-card)", border: "1px solid var(--fx-line)", display: "grid", placeItems: "center" }}>
      <PageLoader fixed={false} show={show} title="Facet" />
      <button className="fx-btn fx-btn--primary" onClick={() => { setShow(true); setTimeout(() => setShow(false), 1800); }}>{show ? "Cargando…" : "Volver a cargar"}</button>
    </div>
  );
}
