export const meta = { title: "CopyButton", group: "Acciones", desc: "Copia al portapapeles con feedback «Copiado» (anunciado a lectores de pantalla) y plan B si no hay Clipboard API." };
import { Button, CopyButton, Input } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 16, justifyItems: "center" }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <CopyButton value="npx @zahidhm/facetui init" />
        <CopyButton value="sk_live_51Hx…" variant="soft">Copiar clave</CopyButton>
        <CopyButton value="Hola" aria-label="Copiar" children={null} />
      </div>
      <div style={{ display: "flex", gap: 8, width: "min(100%, 420px)" }}>
        <Input readOnly defaultValue="https://facet.dev/invitacion/8f3k2" aria-label="Enlace" />
        <CopyButton value="https://facet.dev/invitacion/8f3k2" variant="primary" />
      </div>
      <Button variant="ghost" disabled>El valor puede ser una función: <code>value={"{() => …}"}</code></Button>
    </div>
  );
}
