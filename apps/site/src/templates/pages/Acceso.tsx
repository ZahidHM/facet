import { useState } from "react";
import { Button, Card, Checkbox, Field, Input } from "@facet/react";
import { Github, Mail, Zap } from "lucide-react";

export function Acceso({ onEnter }: { onEnter: () => void }) {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [v, setV] = useState({ name: "", email: "", pass: "" }), [e, setE] = useState<Record<string, string>>({});
  const submit = () => {
    const x: Record<string, string> = {};
    if (mode === "up" && v.name.trim().length < 3) x.name = "Escribe tu nombre.";
    if (!/^\S+@\S+\.\S+$/.test(v.email)) x.email = "Escribe un correo válido (nombre@dominio.com).";
    if (v.pass.length < 8) x.pass = "Mínimo 8 caracteres.";
    setE(x); if (!Object.keys(x).length) onEnter();
  };
  return (
    <div className="t-auth">
      <section className="t-auth__form">
        <div className="fx-brand" style={{ padding: 0 }}><span className="fx-brand__mark"><Zap size={15} /></span>Atlas</div>
        <div className="fx-stack" style={{ maxWidth: 380, width: "100%", margin: "auto" }}>
          <div><h1 className="fx-display fx-h2" style={{ fontSize: "2rem" }}>{mode === "in" ? "Bienvenida de vuelta" : "Crea tu cuenta"}</h1><p className="fx-muted" style={{ marginTop: 6 }}>{mode === "in" ? "Entra para ver tu panel." : "14 días gratis, sin tarjeta."}</p></div>
          <form className="fx-stack" onSubmit={(ev) => { ev.preventDefault(); submit(); }} noValidate>
            {mode === "up" && <Field label="Nombre" error={e.name}>{(id) => <Input id={id} value={v.name} invalid={!!e.name} onChange={(ev) => setV({ ...v, name: ev.target.value })} placeholder="Zoe Vega" autoComplete="name" />}</Field>}
            <Field label="Correo" error={e.email}>{(id) => <Input id={id} type="email" value={v.email} invalid={!!e.email} onChange={(ev) => setV({ ...v, email: ev.target.value })} placeholder="zoe@empresa.com" autoComplete="email" />}</Field>
            <Field label="Contraseña" error={e.pass}>{(id) => <Input id={id} type="password" value={v.pass} invalid={!!e.pass} onChange={(ev) => setV({ ...v, pass: ev.target.value })} placeholder="••••••••" autoComplete={mode === "in" ? "current-password" : "new-password"} />}</Field>
            <div className="fx-row"><Checkbox label="Recordarme" defaultChecked /><span className="fx-spacer" />{mode === "in" && <button type="button" className="t-link">¿Olvidaste la contraseña?</button>}</div>
            <Button type="submit" block size="lg">{mode === "in" ? "Entrar al panel" : "Crear cuenta"}</Button>
          </form>
          <div className="fx-row"><hr style={{ flex: 1, border: 0, borderTop: "var(--fx-bw) solid var(--fx-line)" }} /><span className="fx-muted">o continúa con</span><hr style={{ flex: 1, border: 0, borderTop: "var(--fx-bw) solid var(--fx-line)" }} /></div>
          <div className="fx-row"><Button variant="outline" block><Github size={16} /> GitHub</Button><Button variant="outline" block><Mail size={16} /> Correo</Button></div>
          <p className="fx-muted" style={{ textAlign: "center" }}>{mode === "in" ? "¿Sin cuenta?" : "¿Ya tienes cuenta?"} <button type="button" className="t-link" onClick={() => setMode(mode === "in" ? "up" : "in")}>{mode === "in" ? "Regístrate" : "Inicia sesión"}</button></p>
        </div>
      </section>
      <aside className="t-auth__hero" aria-hidden>
        <Card variant="accent"><p className="fx-display" style={{ fontSize: "1.5rem", marginBottom: 14 }}>“Pasamos de tres herramientas a un solo panel y el equipo lo adoptó en un día.”</p><span className="fx-muted">Ana Ruiz · Directora de operaciones (opinión de ejemplo)</span></Card>
      </aside>
    </div>
  );
}
