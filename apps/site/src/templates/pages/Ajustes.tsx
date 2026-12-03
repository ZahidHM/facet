import { useState, type ReactNode } from "react";
import { Avatar, Badge, Button, Card, Field, Input, Modal, Select, Switch, Tabs, Textarea } from "@facet/react";
import type { Ctx } from "../kit";

function Row({ title, desc, children }: { title: string; desc: string; children: ReactNode }) {
  return <div className="fx-row" style={{ padding: "12px 0", borderBottom: "var(--fx-bw) solid var(--fx-line)" }}><div style={{ minWidth: 0 }}><b>{title}</b><div className="fx-muted">{desc}</div></div><span className="fx-spacer" />{children}</div>;
}

export function Ajustes({ toast }: Ctx) {
  const [n, setN] = useState({ email: true, push: false, digest: true });
  const [del, setDel] = useState(false);
  const flip = (k: keyof typeof n) => (v: boolean) => setN({ ...n, [k]: v });
  return (
    <Tabs variant="segmented" items={[
      { id: "profile", label: "Perfil", content: (
        <Card title="Perfil">
          <div className="fx-row" style={{ marginBottom: 16 }}><Avatar name="Zoe Vega" size="lg" /><div><b>Zoe Vega</b><div className="fx-muted">Administradora</div></div><span className="fx-spacer" /><Button variant="outline" size="sm" onClick={() => toast("Elige una imagen (demostración)")}>Cambiar foto</Button></div>
          <div className="fx-stack" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
            <Field label="Nombre">{(id) => <Input id={id} defaultValue="Zoe Vega" autoComplete="name" />}</Field>
            <Field label="Correo">{(id) => <Input id={id} type="email" defaultValue="zoe@empresa.com" autoComplete="email" />}</Field>
            <Field label="Idioma">{(id) => <Select id={id} defaultValue="es"><option value="es">Español</option><option value="en">English</option></Select>}</Field>
          </div>
          <div style={{ marginTop: 14 }}><Field label="Biografía" hint="Máximo 200 caracteres.">{(id) => <Textarea id={id} defaultValue="Diseño sistemas de producto." />}</Field></div>
          <div className="fx-row" style={{ marginTop: 16, justifyContent: "flex-end" }}><Button variant="ghost" onClick={() => toast("Cambios descartados")}>Descartar</Button><Button onClick={() => toast("Cambios guardados")}>Guardar cambios</Button></div>
        </Card>) },
      { id: "notif", label: "Avisos", content: (
        <Card title="Preferencias">
          <Row title="Correo" desc="Resumen de actividad y avisos de facturación."><Switch checked={n.email} onChange={flip("email")} label="Correo" /></Row>
          <Row title="Notificaciones push" desc="Alertas inmediatas en tu dispositivo."><Switch checked={n.push} onChange={flip("push")} label="Push" /></Row>
          <Row title="Resumen semanal" desc="Cada lunes a las 9:00."><Switch checked={n.digest} onChange={flip("digest")} label="Resumen semanal" /></Row>
        </Card>) },
      { id: "sec", label: "Seguridad", content: (
        <Card title="Zona de riesgo" action={<Badge tone="bad" dot>Irreversible</Badge>}>
          <p className="fx-muted" style={{ marginBottom: 14 }}>Eliminar tu cuenta borra proyectos, miembros y facturas.</p>
          <Button variant="danger" onClick={() => setDel(true)}>Eliminar cuenta…</Button>
          <Modal open={del} onClose={() => setDel(false)} title="¿Eliminar la cuenta?" footer={<><Button variant="ghost" onClick={() => setDel(false)}>Cancelar</Button><Button variant="danger" onClick={() => { setDel(false); toast("Demostración: no se borró nada"); }}>Sí, eliminar</Button></>}>
            <p className="fx-muted">Esta acción no se puede deshacer. (Demostración: no borra nada.)</p>
          </Modal>
        </Card>) },
    ]} />
  );
}
