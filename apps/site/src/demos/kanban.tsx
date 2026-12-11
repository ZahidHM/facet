export const meta = { title: "Kanban", group: "Datos", desc: "Tablero con columnas y tarjetas arrastrables (ratón y táctil, en táctil desde el asa), límite WIP, columnas plegables, tarjetas a medida y alta en línea. Teclado: Espacio agarra, flechas mueven entre columnas y posiciones, Espacio suelta, Escape cancela." };
import { useState } from "react";
import { Badge, Kanban, type KanbanCard, type KanbanColumn } from "@facet/react";

type Task = KanbanCard & { owner: string; points: number; tone: "ok" | "warn" | "bad" | "accent" };
const init: KanbanColumn<Task>[] = [
  { id: "todo", title: "Pendiente", cards: [
    { id: "t1", title: "Conciliar cobros de noviembre", description: "Revisar los 14 movimientos sin factura asociada.", tags: ["Finanzas"], owner: "Marta", points: 3, tone: "warn" },
    { id: "t2", title: "Plantilla de recibo en PDF", tags: ["Diseño"], owner: "Iván", points: 2, tone: "accent" },
    { id: "t3", title: "Alta de nuevos comercios en lote", description: "CSV con validación de IBAN y país.", owner: "Sara", points: 5, tone: "accent" },
  ] },
  { id: "doing", title: "En curso", wip: 2, cards: [
    { id: "t4", title: "Reembolsos parciales", description: "Importe máximo = cobro original menos reembolsos previos.", tags: ["API"], owner: "Iván", points: 5, tone: "warn" },
    { id: "t5", title: "Corregir redondeo en divisas", tags: ["Bug"], owner: "Marta", points: 1, tone: "bad" },
  ] },
  { id: "review", title: "En revisión", wip: 3, cards: [{ id: "t6", title: "Webhooks con reintentos", tags: ["API"], owner: "Sara", points: 3, tone: "ok" }] },
  { id: "done", title: "Hecho", cards: [{ id: "t7", title: "Exportar liquidaciones a CSV", owner: "Marta", points: 2, tone: "ok" }, { id: "t8", title: "Modo oscuro del panel", owner: "Iván", points: 2, tone: "ok" }] },
  { id: "empty", title: "Archivo", collapsed: true, cards: [] },
];

export default function Demo() {
  const [cols, setCols] = useState(init), [last, setLast] = useState("");
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <Kanban<Task> label="Tablero del sprint" columns={cols} onChange={(c) => { setCols(c); setLast(`Guardado: ${c.map((x) => `${x.title} ${x.cards.length}`).join(" · ")}`); }} addable
        createCard={(_, title) => ({ id: `n${Date.now()}`, title, owner: "Tú", points: 1, tone: "accent" })}
        renderCard={(t) => (
          <>
            <span className="fx-kb__title">{t.title}</span>
            {t.description && <span className="fx-kb__desc">{t.description}</span>}
            <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              {t.tags?.map((g) => <Badge key={g} tone={t.tone === "bad" ? "bad" : "neutral"}>{g}</Badge>)}
              <span className="fx-muted" style={{ marginLeft: "auto", fontSize: ".78rem" }}>{t.owner} · {t.points} pt</span>
            </span>
          </>
        )} />
      <p className="fx-muted" aria-live="polite">{last || "«En curso» admite 2 tarjetas y «En revisión» 3: al pasarte, el contador se marca. «Archivo» está plegada, también acepta tarjetas."}</p>
    </div>
  );
}
