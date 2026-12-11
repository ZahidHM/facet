export const meta = { title: "Stepper · pasos guiados", group: "Navegación", desc: "Indicador de pasos, contenido animado y Atrás/Siguiente. Los pasos hechos son clicables." };
import { useState } from "react";
import { Stepper } from "@facet/react";

export default function Demo() {
  const [done, setDone] = useState(false);
  if (done) return <p className="fx-display" style={{ textAlign: "center" }}>Listo. <button className="fx-btn fx-btn--ghost" onClick={() => setDone(false)}>Reiniciar</button></p>;
  return (
    <div style={{ width: "min(100%, 460px)", margin: "0 auto" }}>
      <Stepper onComplete={() => setDone(true)} steps={[
        { title: "Cuenta", content: <label className="fx-field"><span className="fx-field__label">Correo</span><input className="fx-input" placeholder="tu@correo.com" /></label> },
        { title: "Plan", content: <p>Elige el plan que se ajusta a tu equipo. Puedes cambiarlo después.</p> },
        { title: "Listo", content: <p>Revisa y confirma. Te enviamos un correo con los siguientes pasos.</p> },
      ]} />
    </div>
  );
}
