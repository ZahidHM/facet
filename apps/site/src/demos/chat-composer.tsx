export const meta = { title: "ChatComposer", group: "Chat", desc: "Caja de mensaje: se expande sola, Enter envía y Mayús+Enter salta, adjuntos con miniaturas (botón, pegar o arrastrar), menciones con @, comandos con / y respuesta citada." };
import { useState } from "react";
import { ChatComposer, Kbd } from "@facet/react";

const people = [{ id: "ana", name: "Ana Ruiz", hint: "Finanzas" }, { id: "leo", name: "Leo Vargas", hint: "Soporte" }, { id: "marta", name: "Marta Núñez", hint: "Producto" }];
const cmds = [{ id: "resumen", hint: "Resume la conversación" }, { id: "recordar", hint: "Crear un recordatorio" }, { id: "asignar", hint: "Asignar a una persona" }];

export default function Demo() {
  const [log, setLog] = useState<string[]>([]), [reply, setReply] = useState<boolean>(true), [stream, setStream] = useState(false), [dis, setDis] = useState(false);
  return (
    <div style={{ display: "grid", gap: 14, maxWidth: 640 }}>
      <p className="fx-muted" style={{ margin: 0 }}>Escribe <Kbd>@</Kbd> para mencionar, <Kbd>/</Kbd> al inicio para comandos, pega una imagen o arrástrala aquí.</p>
      <ChatComposer attach mentions={people} commands={cmds} replyTo={reply ? { author: "Ana Ruiz", text: "¿Puedes enviarme el informe antes de las 5?" } : null} onCancelReply={() => setReply(false)}
        streaming={stream} onStop={() => setStream(false)} disabled={dis} onSend={({ text, files }) => { setLog((l) => [`${text || "(sin texto)"}${files.length ? ` · ${files.length} adjunto(s)` : ""}`, ...l]); setStream(true); setTimeout(() => setStream(false), 3000); }} />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="fx-btn fx-btn--outline" onClick={() => setReply(true)}>Citar respuesta</button>
        <button className="fx-btn fx-btn--outline" onClick={() => setDis((d) => !d)}>{dis ? "Habilitar" : "Deshabilitar"}</button>
      </div>
      <p className="fx-muted" style={{ margin: 0 }}>{stream ? "Respondiendo… (el botón es «Detener», Enter no envía)" : "Enviados:"}</p>
      <ul style={{ margin: 0, paddingInlineStart: 18 }}>{log.map((l, i) => <li key={i}>{l}</li>)}</ul>
    </div>
  );
}
