export const meta = { title: "Asistente de IA · chat", group: "Chat", desc: "Patrón ChatGPT/Claude: respuesta en streaming con cursor, pasos colapsables («Pensando…», «Buscó en…»), bloques de código con copiar, fuentes en chips y botón Detener." };
import { useEffect, useRef, useState } from "react";
import { AssistantMessage, Chat, ChatComposer, ChatThread, type AssistantSource, type AssistantStep, type ChatMessage } from "@facet/react";

const bot = { id: "ia", name: "Facet IA" }, me = { id: "yo", name: "Tú" };
const ANSWER = `Para cobrar con **tarjeta** necesitas tres pasos:

- Crear el \`PaymentIntent\` en tu servidor
- Confirmarlo en el cliente con el \`client_secret\`
- Escuchar el webhook para marcar el pedido como pagado

Un ejemplo mínimo:

\`\`\`ts
const intent = await api.post("/intents", { amount: 4200, currency: "eur" });
await confirm(intent.client_secret);
\`\`\`

Nunca marques un pedido como pagado desde el navegador.`;
const SOURCES: AssistantSource[] = [{ title: "Guía de pagos" }, { title: "Referencia de webhooks" }, { title: "Buenas prácticas de seguridad" }];

type St = { id: string; content: string; steps: AssistantStep[]; done: boolean; stopped?: boolean };

export default function Demo() {
  const [msgs, setMsgs] = useState<ChatMessage[]>([{ id: "u0", author: me, time: Date.now() - 60_000, text: "¿Cómo cobro con tarjeta?" }]);
  const [a, setA] = useState<St | null>(null), timer = useRef<number>(0), n = useRef(1);
  const run = () => {
    clearInterval(timer.current); const id = `a${n.current++}`; let i = 0, phase = 0;
    setA({ id, content: "", done: false, steps: [{ id: "s1", title: "Pensando…", status: "running", detail: "Reviso el flujo de pago con tarjeta." }] });
    timer.current = window.setInterval(() => {
      phase++;
      if (phase === 6) setA((s) => s && { ...s, steps: [{ ...s.steps[0], title: "Pensó durante 2 s", status: "done" }, { id: "s2", title: "Buscando en la documentación…", status: "running", detail: "3 resultados relevantes." }] });
      if (phase === 12) setA((s) => s && { ...s, steps: [s.steps[0], { ...s.steps[1], title: "Buscó en la documentación", status: "done" }] });
      if (phase > 12) { i = Math.min(ANSWER.length, i + 3); setA((s) => s && { ...s, content: ANSWER.slice(0, i) }); if (i >= ANSWER.length) { clearInterval(timer.current); setA((s) => s && { ...s, done: true }); } }
    }, 100);
  };
  useEffect(() => { run(); return () => clearInterval(timer.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const stop = () => { clearInterval(timer.current); setA((s) => s && { ...s, done: true, stopped: true, steps: s.steps.map((x) => (x.status === "running" ? { ...x, status: "done" as const, title: x.title.replace("…", "") } : x)) }); };
  const send = ({ text }: { text: string }) => { if (a && !a.done) return; if (a) setMsgs((m) => [...m, { id: a.id, author: bot, time: Date.now(), text: a.content + (a.stopped ? "\n\nRespuesta detenida." : "") }]); setMsgs((m) => [...m, { id: `u${n.current++}`, author: me, time: Date.now(), text }]); run(); };
  const render = (m: ChatMessage) => <AssistantMessage content={String(m.text)} sources={SOURCES} onRegenerate={run} onFeedback={() => {}} />;
  const all: ChatMessage[] = a ? [...msgs, { id: a.id, author: bot, time: Date.now(), text: a.content }] : msgs;
  return (
    <div style={{ height: 600, border: "1px solid var(--fx-line)", borderRadius: "var(--fx-r-card)", overflow: "hidden" }}>
      <Chat>
        <ChatThread variant="assistant" currentUserId="yo" messages={all} label="Conversación con el asistente"
          renderMessage={(m) => m.author.id === "ia" && a && m.id === a.id && !a.done ? <AssistantMessage content={a.content} steps={a.steps} streaming /> : m.id === a?.id ? <AssistantMessage content={a.content + (a.stopped ? "\n\nRespuesta detenida." : "")} steps={a.steps} sources={a.stopped ? undefined : SOURCES} onRegenerate={run} onFeedback={() => {}} /> : m.author.id === "ia" ? render(m) : undefined} />
        <ChatComposer onSend={send} streaming={!!a && !a.done} onStop={stop} placeholder="Pregunta lo que quieras…" commands={[{ id: "resumir", hint: "Resume el hilo" }]} />
      </Chat>
    </div>
  );
}
