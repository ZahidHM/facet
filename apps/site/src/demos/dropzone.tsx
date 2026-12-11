export const meta = { title: "Dropzone · subir archivos", group: "Formularios", desc: "Arrastrar y soltar, clic o teclado. Valida tipo, tamaño y cantidad; los rechazados quedan con su error. Miniaturas, progreso y quitar." };
import { useState } from "react";
import { Dropzone, Field, type UploadItem } from "@facet/react";

export default function Demo() {
  const [items, setItems] = useState<UploadItem[]>([]), [manual, setManual] = useState<Record<string, number>>({});
  return (
    <div style={{ display: "grid", gap: 28, maxWidth: 520 }}>
      <Field label="Documentos (PDF o imagen, 2 MB, máx. 4)" hint="Los archivos no válidos se listan con el motivo.">
        {() => <Dropzone value={items} onChange={setItems} accept="image/*,.pdf" maxSize={2 * 1024 * 1024} maxFiles={4} simulateProgress />}
      </Field>
      <Field label="Avatar (uno solo, progreso controlado por prop)">
        {() => <Dropzone accept="image/png,image/jpeg" multiple={false} label="Elige o suelta una imagen" progress={manual}
          onChange={(l) => { const n: Record<string, number> = {}; l.forEach((i) => (n[i.id] = manual[i.id] ?? 65)); setManual(n); }} />}
      </Field>
      <Field label="Desactivado">{() => <Dropzone disabled />}</Field>
    </div>
  );
}
