export const meta = { title: "OtpInput · código de verificación", group: "Pagos", desc: "Seis dígitos con avance automático, borrado hacia atrás, pegado y autocompletado del SMS. Código de prueba: 123456." };
import { useState } from "react";
import { OtpInput } from "@facet/react";

export default function Demo() {
  const [state, setState] = useState<"idle" | "ok" | "bad">("idle");
  return (
    <div style={{ display: "grid", gap: 10, width: "100%", maxWidth: 360, marginInline: "auto" }}>
      <OtpInput invalid={state === "bad"} onChange={() => setState("idle")} onComplete={(c) => setState(c === "123456" ? "ok" : "bad")} />
      <span role="status" className={state === "bad" ? "fx-field__err" : "fx-muted"} style={{ textAlign: "center", fontSize: 13 }}>
        {state === "ok" ? "✓ Código verificado" : state === "bad" ? "Código incorrecto, inténtalo de nuevo" : "Te enviamos un SMS al ••• 4821"}
      </span>
    </div>
  );
}
