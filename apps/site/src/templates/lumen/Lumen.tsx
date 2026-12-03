import { useState } from "react";
import { Accordion, Alert, AreaChart, Avatar, Badge, Button, Card, Field, Input, Select, Stat, Switch, Textarea } from "@facet/react";
import { ArrowRight, Check, CheckCircle2, Menu, Sparkles, X } from "lucide-react";
import { money, useToasts } from "../kit";

const PLANS = [
  { id: "starter", name: "Starter", m: 0, blurb: "Para probar con tu equipo.", feats: ["3 proyectos", "1 GB de almacenamiento", "Soporte por correo"], cta: "Empezar gratis" },
  { id: "pro", name: "Pro", m: 29, blurb: "Para equipos que ya publican.", feats: ["Proyectos ilimitados", "50 GB de almacenamiento", "Plantillas premium", "Soporte prioritario"], cta: "Probar 14 días", hot: true },
  { id: "team", name: "Empresa", m: 99, blurb: "Para organizaciones con requisitos.", feats: ["Todo lo de Pro", "SSO y auditoría", "SLA del 99.9%", "Gestor de cuenta"], cta: "Hablar con ventas" },
];
const FAQ = [
  { title: "¿Puedo cambiar de plan después?", content: "Sí. Cambias de plan cuando quieras y el cobro se ajusta de forma proporcional." },
  { title: "¿Hay periodo de prueba?", content: "El plan Pro incluye 14 días de prueba sin tarjeta." },
  { title: "¿Qué pasa con mis datos si cancelo?", content: "Puedes exportarlos en cualquier momento y los conservamos 30 días tras cancelar." },
];

export function Lumen({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const { push, view } = useToasts();
  const [menu, setMenu] = useState(false);
  const nav = [["inicio", "Inicio"], ["precios", "Precios"], ["contacto", "Contacto"]] as const;
  const cur = nav.find((n) => n[0] === section)?.[0] ?? "inicio";
  const go = (s: string) => { setMenu(false); onSection(s); };
  return (
    <div className="lm">
      <header className="lm-top">
        <button type="button" className="lm-brand" onClick={() => go("inicio")}><Sparkles size={18} aria-hidden /> Lumen</button>
        <nav className="lm-nav" aria-label="Principal">{nav.map(([id, l]) => <button key={id} type="button" aria-current={id === cur ? "page" : undefined} onClick={() => go(id)}>{l}</button>)}</nav>
        <span className="fx-spacer" />
        <Button size="sm" variant="ghost" className="lm-login" onClick={() => push("Inicio de sesión (demostración)")}>Entrar</Button>
        <Button size="sm" onClick={() => go("precios")}>Empezar</Button>
        <button type="button" className="lm-burger" aria-label={menu ? "Cerrar menú" : "Abrir menú"} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={22} /> : <Menu size={22} />}</button>
        {menu && <div className="lm-sheet">{nav.map(([id, l]) => <button key={id} type="button" aria-current={id === cur ? "page" : undefined} onClick={() => go(id)}>{l}<ArrowRight size={18} aria-hidden /></button>)}</div>}
      </header>
      <main className="lm-main">
        {cur === "inicio" && <Inicio go={go} />}
        {cur === "precios" && <Precios toast={push} go={go} />}
        {cur === "contacto" && <Contacto toast={push} />}
      </main>
      <footer className="lm-foot"><b className="lm-brand"><Sparkles size={16} aria-hidden /> Lumen</b><span className="fx-muted">© 2026 Lumen · Sitio de ejemplo de la plantilla</span><nav aria-label="Pie">{nav.map(([id, l]) => <button key={id} type="button" onClick={() => go(id)}>{l}</button>)}</nav></footer>
      {view}
    </div>
  );
}

function Inicio({ go }: { go: (s: string) => void }) {
  const [live, setLive] = useState(true);
  return (
    <>
      <section className="lm-hero">
        <div className="lm-hero__t">
          <Badge tone="accent" dot>Novedad · Informes en tiempo real</Badge>
          <h1 className="fx-display lm-h1">Entiende tu negocio sin abrir otra hoja de cálculo.</h1>
          <p className="lm-lead">Lumen reúne tus métricas, tu equipo y tus clientes en un solo lugar, con informes que se actualizan solos.</p>
          <div className="fx-row" style={{ flexWrap: "wrap" }}><Button size="lg" onClick={() => go("precios")}>Ver planes <ArrowRight size={16} /></Button><Button size="lg" variant="outline" onClick={() => go("contacto")}>Hablar con nosotros</Button></div>
        </div>
        <Card className="lm-shot" title="Ingresos de la semana" action={<label className="fx-row" style={{ gap: 8 }}><span className="fx-muted">En vivo</span><Switch checked={live} onChange={setLive} label="Actualización en vivo" /></label>}>
          <AreaChart label="Ingresos de la semana" height={150} data={live ? [12, 15, 14, 19, 22, 26, 31] : [12, 12, 13, 13, 14, 14, 15]} />
          <div className="fx-grid-4 lm-mini"><Stat label="Hoy" value={money(live ? 4210 : 3900)} delta={8} /><Stat label="Semana" value={money(live ? 21480 : 20100)} delta={4} /></div>
        </Card>
      </section>
      <section className="lm-sec" aria-labelledby="lm-f"><h2 id="lm-f" className="fx-display lm-h2">Todo lo que necesitas, sin ruido.</h2>
        <div className="lm-bento">
          <Card className="lm-b1" title="Informes que se arman solos"><p className="fx-muted">Elige un periodo y Lumen prepara el resumen con gráficos listos para compartir o descargar.</p></Card>
          <Card className="lm-b2" title="Tu equipo, en sintonía"><div className="fx-row"><Avatar name="Ana Ruiz" /><Avatar name="Luis Mora" /><Avatar name="Sofía Paz" /><Badge tone="ok" dot>3 en línea</Badge></div></Card>
          <Card className="lm-b3" variant="accent" title="Hecho para móviles"><p>Cada pantalla se adapta al teléfono, no solo se encoge.</p></Card>
          <Card className="lm-b4" title="Seguro desde el primer día"><ul className="lm-list"><li><Check size={15} /> Cifrado en tránsito y en reposo</li><li><Check size={15} /> Roles y permisos</li><li><Check size={15} /> Registro de actividad</li></ul></Card>
        </div>
      </section>
      <section className="lm-sec lm-quote"><blockquote><p className="fx-display">“Dejamos de pelear con hojas de cálculo. El equipo adoptó Lumen en una tarde.”</p><footer className="fx-row"><Avatar name="Valeria Núñez" size="lg" /><span><b>Valeria Núñez</b><br /><span className="fx-muted">Directora de operaciones · empresa de ejemplo</span></span></footer></blockquote></section>
      <section className="lm-sec" aria-labelledby="lm-q"><h2 id="lm-q" className="fx-display lm-h2">Preguntas frecuentes</h2><Accordion items={FAQ} /></section>
      <section className="lm-sec"><Card variant="accent" className="lm-cta"><div><h2 className="fx-display lm-h2">Empieza hoy, gratis.</h2><p>Sin tarjeta. Cancela cuando quieras.</p></div><Button size="lg" variant="outline" onClick={() => go("precios")}>Crear cuenta</Button></Card></section>
    </>
  );
}

function Precios({ toast, go }: { toast: (t: string) => void; go: (s: string) => void }) {
  const [yearly, setYearly] = useState(true);
  const price = (m: number) => (yearly ? Math.round(m * 0.8) : m);
  return (
    <>
      <section className="lm-sec lm-center"><h1 className="fx-display lm-h1">Planes simples, sin letra chica.</h1><p className="lm-lead">Empieza gratis y crece a tu ritmo.</p>
        <label className="fx-row lm-toggle"><span className={yearly ? "fx-muted" : ""}>Mensual</span><Switch checked={yearly} onChange={setYearly} label="Facturación anual" /><span className={!yearly ? "fx-muted" : ""}>Anual <Badge tone="ok">−20%</Badge></span></label></section>
      <section className="lm-plans" aria-label="Planes">
        {PLANS.map((p) => <Card key={p.id} variant={p.hot ? "accent" : "glass"} className="lm-plan" data-hot={p.hot}>
          <div className="fx-row"><h2 className="fx-card__title">{p.name}</h2>{p.hot && <Badge variant="outline">Popular</Badge>}</div>
          <p className="fx-muted">{p.blurb}</p>
          <div className="lm-price"><span className="fx-stat__value">{p.m === 0 ? "$0" : money(price(p.m))}</span><span className="fx-muted">{p.m === 0 ? "para siempre" : "/ mes"}</span></div>
          <ul className="lm-list">{p.feats.map((f) => <li key={f}><CheckCircle2 size={16} aria-hidden /> {f}</li>)}</ul>
          <Button block variant={p.hot ? "outline" : "primary"} onClick={() => (p.id === "team" ? go("contacto") : toast(`Elegiste ${p.name}${p.m ? (yearly ? " · facturación anual" : " · facturación mensual") : ""}`))}>{p.cta}</Button>
        </Card>)}
      </section>
      <section className="lm-sec" aria-labelledby="lm-pq"><h2 id="lm-pq" className="fx-display lm-h2">Preguntas sobre precios</h2><Accordion items={FAQ} /></section>
    </>
  );
}

function Contacto({ toast }: { toast: (t: string) => void }) {
  const [v, setV] = useState({ name: "", email: "", topic: "ventas", msg: "" }), [e, setE] = useState<Record<string, string>>({}), [sent, setSent] = useState(false);
  const submit = () => {
    const x: Record<string, string> = {};
    if (v.name.trim().length < 3) x.name = "Escribe tu nombre.";
    if (!/^\S+@\S+\.\S+$/.test(v.email)) x.email = "Escribe un correo válido (nombre@dominio.com).";
    if (v.msg.trim().length < 10) x.msg = "Cuéntanos un poco más (mínimo 10 caracteres).";
    setE(x); if (!Object.keys(x).length) { setSent(true); toast("Mensaje enviado"); }
  };
  return (
    <section className="lm-sec lm-contact">
      <div><h1 className="fx-display lm-h1">Hablemos.</h1><p className="lm-lead">Cuéntanos qué necesitas y te respondemos en un día hábil.</p></div>
      {sent ? <Alert tone="ok" icon={<CheckCircle2 size={18} />} title={`¡Gracias, ${v.name.split(" ")[0]}!`}>Recibimos tu mensaje sobre «{v.topic}» y te escribiremos a {v.email}.</Alert> : (
        <Card><form className="fx-stack" noValidate onSubmit={(ev) => { ev.preventDefault(); submit(); }}>
          <Field label="Nombre" error={e.name}>{(id) => <Input id={id} value={v.name} invalid={!!e.name} onChange={(ev) => setV({ ...v, name: ev.target.value })} autoComplete="name" />}</Field>
          <Field label="Correo" error={e.email}>{(id) => <Input id={id} type="email" value={v.email} invalid={!!e.email} onChange={(ev) => setV({ ...v, email: ev.target.value })} autoComplete="email" />}</Field>
          <Field label="Tema">{(id) => <Select id={id} value={v.topic} onChange={(ev) => setV({ ...v, topic: ev.target.value })}><option value="ventas">Ventas</option><option value="soporte">Soporte</option><option value="prensa">Prensa</option></Select>}</Field>
          <Field label="Mensaje" error={e.msg}>{(id) => <Textarea id={id} value={v.msg} onChange={(ev) => setV({ ...v, msg: ev.target.value })} />}</Field>
          <Button type="submit" size="lg">Enviar mensaje</Button>
        </form></Card>)}
    </section>
  );
}
