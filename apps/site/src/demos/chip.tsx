export const meta = { title: "Chip", group: "Formularios", desc: "Etiqueta compacta quitable, seleccionable como filtro (aria-pressed) o con icono." };
import { useState } from "react";
import { Chip } from "@facet/react";
import { Tag, Star } from "lucide-react";

export default function Demo() {
  const [tags, setTags] = useState(["Diseño", "Backend", "Urgente"]);
  const [f, setF] = useState<string[]>(["Pagadas"]);
  const toggle = (x: string) => setF((a) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]));
  return (
    <div style={{ display: "grid", gap: 18, justifyItems: "center" }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>{tags.map((t) => <Chip key={t} icon={<Tag />} onRemove={() => setTags(tags.filter((x) => x !== t))}>{t}</Chip>)}{!tags.length && <span className="fx-muted">Sin etiquetas</span>}</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }} role="group" aria-label="Filtros">{["Pagadas", "Pendientes", "Vencidas"].map((x) => <Chip key={x} selected={f.includes(x)} onSelectedChange={() => toggle(x)}>{x}</Chip>)}</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}><Chip icon={<Star />} selected onSelectedChange={() => {}} onRemove={() => {}}>Seleccionable y quitable</Chip><Chip>Simple</Chip><Chip disabled onRemove={() => {}}>Deshabilitado</Chip></div>
    </div>
  );
}
