import { useState } from "react";
import { Button, Card, Checkbox, Field, Input } from "@facet/react";
import { Github, Mail, Zap } from "lucide-react";

export function Acceso({ onEnter }: { onEnter: () => void }) {
  const [mode, setMode] = useState<"in" | "up">("in");
  return (
    <div className="t-auth">
      <section className="t-auth__form">
        <div className="fx-brand" style={{ padding: 0 }}><span className="fx-brand__mark"><Zap size={15} /></span>Atlas</div>
        <div className="fx-stack" style={{ maxWidth: 380, width: "100%", margin: "auto" }}>
          <div><h1 className="fx-display fx-h2" style={{ fontSize: "2rem" }}>{mode === "in" ? "Bienvenida de vuelta" : "Crea tu cuenta"}</h1><p className="fx-muted" style={{ marginTop: 6 }}>{mode === "in" ? "Entra para ver tu panel." : "14 días gratis, sin tarjeta."}</p></div>
          <form className="fx-stack" onSubmit={(e) => { e.preventDefault(); onEnter(); }}>
            {mode === "up" && <Field label="Nombre">{(id) => <Input id={id} placeholder="Zoe Vega" autoComplete="name" />}</Field>}
            <Field label="Correo">{(id) => <Input id={id} type="email" placeholder="zoe@empresa.com" autoComplete="email" />}</Field>
            <Field label="Contraseña">{(id) => <Input id={id} type="password" placeholder="••••••••" autoComplete={mode === "in" ? "current-password" : "new-password"} />}</Field>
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
