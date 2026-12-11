export const meta = { title: "Comentario enriquecido", group: "Editor", desc: "Versión compacta para comentarios: sin barra fija (burbuja al seleccionar), @menciones con el menú y envío vacío bloqueado." };
import { useState } from "react";
import { Avatar, Button, RichTextEditor } from "@facet/react";

const PEOPLE = [{ id: "ana", label: "Ana Ruiz" }, { id: "luis", label: "Luis Ortega" }, { id: "marta", label: "Marta Vega" }, { id: "pablo", label: "Pablo Núñez" }];
type C = { id: number; who: string; when: string; html: string; re?: boolean; role?: string; likes: number };
const START: C[] = [
  { id: 1, who: "Luis Ortega", when: "hace 3 h", role: "Autor", html: "<p>Subí la versión 2 del informe trimestral. El margen bruto sube al <strong>38,4 %</strong>; la tabla de la página 4 está pendiente de revisión.</p>", likes: 2 },
  { id: 2, who: "Ana Ruiz", when: "hace 2 h", html: "<p>Lo reviso hoy. <span data-mention=\"luis\">@Luis Ortega</span>, ¿puedes confirmar las <strong>cifras</strong> de marzo?</p>", likes: 1 },
  { id: 3, who: "Luis Ortega", when: "hace 1 h", role: "Autor", re: true, html: "<p>Confirmadas con Contabilidad: <code>1.248.300 €</code> de ingresos.</p>", likes: 0 },
];

export default function Demo() {
  const [html, setHtml] = useState(""), [list, setList] = useState(START), [key, setKey] = useState(0), [liked, setLiked] = useState<number[]>([]);
  const send = () => { if (!html) return; setList((l) => [...l, { id: l.length + 1, who: "Tú", when: "ahora", html, likes: 0 }]); setHtml(""); setKey((k) => k + 1); };
  const like = (id: number) => setLiked((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  return (
    <div className="fx-cmt">
      <div className="fx-cmt__hd"><b>Comentarios</b><span>{list.length} en «Informe T1 · v2»</span></div>
      {list.map((c) => {
        const n = c.likes + (liked.includes(c.id) ? 1 : 0);
        return (
          <div key={c.id} className={c.re ? "fx-cmt__it fx-cmt__it--re" : "fx-cmt__it"}>
            <Avatar name={c.who} size="sm" />
            <div className="fx-cmt__main">
              <div className="fx-cmt__who"><b>{c.who}</b>{c.role && <i>{c.role}</i>}<span>{c.when}</span></div>
              <div className="fx-cmt__body"><RichTextEditor value={c.html} readOnly compact counter={false} minHeight={0} aria-label={`Comentario de ${c.who}`} /></div>
              <div className="fx-cmt__act">
                <button type="button" aria-pressed={liked.includes(c.id)} onClick={() => like(c.id)}>Me gusta{n > 0 ? ` · ${n}` : ""}</button>
                <button type="button">Responder</button>
              </div>
            </div>
          </div>
        );
      })}
      <div className="fx-cmt__new">
        <Avatar name="Tú" size="sm" />
        <div className="fx-cmt__box">
          <RichTextEditor key={key} compact value={html} onChange={setHtml} mentions={PEOPLE} placeholder="Responde… usa @ para mencionar" counter={false} aria-label="Nuevo comentario" />
          <div className="fx-cmt__foot"><span>@ menciona · selecciona texto para dar formato</span><div><Button size="sm" onClick={send} disabled={!html}>Comentar</Button></div></div>
        </div>
      </div>
    </div>
  );
}
