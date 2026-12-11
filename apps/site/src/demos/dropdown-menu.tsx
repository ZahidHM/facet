export const meta = { title: "DropdownMenu", group: "Acciones", desc: "Menú completo: items con icono y atajo, etiquetas, separadores, checkbox, radios, submenús (→ abre, ← cierra), typeahead, peligro y deshabilitado. Reemplaza al Menu básico." };
import { useState } from "react";
import { Button, DropdownMenu, type MenuEntry } from "@facet/react";

export default function Demo() {
  const [grid, setGrid] = useState(true), [bar, setBar] = useState(false), [sort, setSort] = useState("fecha"), [last, setLast] = useState("—");
  const act = (t: string) => () => setLast(t);
  const items: MenuEntry[] = [
    { type: "label", label: "Informe" },
    { label: "Duplicar", kbd: "⌘ D", onSelect: act("Duplicar") },
    { label: "Mover a…", kbd: "⌘ M", onSelect: act("Mover") },
    { type: "sub", label: "Exportar", items: [
      { label: "PDF", onSelect: act("PDF") }, { label: "CSV", onSelect: act("CSV") },
      { type: "sub", label: "Más formatos", items: [{ label: "XLSX", onSelect: act("XLSX") }, { label: "JSON", onSelect: act("JSON") }] },
    ] },
    "sep",
    { type: "label", label: "Vista" },
    { type: "checkbox", label: "Mostrar cuadrícula", checked: grid, onCheckedChange: setGrid },
    { type: "checkbox", label: "Barra lateral", checked: bar, onCheckedChange: setBar, keepOpen: true },
    "sep",
    { type: "label", label: "Ordenar por" },
    { type: "radios", value: sort, onValueChange: setSort, options: [{ value: "fecha", label: "Fecha" }, { value: "importe", label: "Importe" }, { value: "cliente", label: "Cliente" }] },
    "sep",
    { label: "Compartir (sin permiso)", disabled: true },
    { label: "Eliminar", danger: true, kbd: "⌫", onSelect: act("Eliminar") },
  ];
  return (
    <div style={{ display: "grid", gap: 14, justifyItems: "center", minHeight: 320 }}>
      <DropdownMenu trigger={<Button variant="outline">Acciones ▾</Button>} items={items} label="Acciones del informe" />
      <p className="fx-muted" style={{ margin: 0 }}>Última acción: {last} · cuadrícula {grid ? "sí" : "no"} · barra {bar ? "sí" : "no"} · orden {sort}</p>
      <p className="fx-muted" style={{ margin: 0 }}>Teclado: ↓/↑ abren y mueven, Home/End, → entra en submenú, ← sale, escribe «e» para saltar a Exportar/Eliminar, Esc cierra.</p>
    </div>
  );
}
