import { useState } from "react";
import { Badge, Button, Card, Modal, Progress, Radio, Table } from "@facet/react";
import { CreditCard, Download } from "lucide-react";
import { download, money, toCsv, type Ctx } from "../kit";

const PLANS = [["Gratis", 0, "3 asientos · 1 GB · API básica"], ["Pro", 129, "15 asientos · 50 GB · API completa"], ["Equipo", 480, "Asientos ilimitados · 500 GB · SSO"]] as const;
type Inv = { id: string; date: string; total: number; status: "ok" | "warn" };
const INV: Inv[] = [{ id: "F-2031", date: "01 may 2026", total: 129, status: "ok" }, { id: "F-2019", date: "01 abr 2026", total: 129, status: "ok" }, { id: "F-2004", date: "01 mar 2026", total: 129, status: "ok" }, { id: "F-1990", date: "01 feb 2026", total: 99, status: "ok" }];

export function Facturacion({ toast }: Ctx) {
  const [plan, setPlan] = useState<string>("Pro"), [pick, setPick] = useState<string>("Pro"), [open, setOpen] = useState(false);
  const price = PLANS.find((p) => p[0] === plan)![1];
  const apply = () => { setPlan(pick); setOpen(false); toast(`Plan cambiado a ${pick}`); };
  const invoice = (i: Inv) => { download(`${i.id}.csv`, toCsv([["Factura", "Fecha", "Plan", "Total", "Estado"], [i.id, i.date, plan, i.total, "Pagada"]])); toast(`Descargada ${i.id}`); };
  return (
    <>
      <div className="fx-grid-2">
        <Card title="Tu plan" action={<Badge tone="accent">{plan}</Badge>}>
          <div className="fx-row" style={{ alignItems: "flex-end" }}><div className="fx-stat__value">{money(price)}<span className="fx-muted" style={{ fontSize: ".9rem", fontWeight: 400 }}> /mes</span></div><span className="fx-spacer" /><Button onClick={() => { setPick(plan); setOpen(true); }}>Cambiar plan</Button></div>
          <div className="fx-stack" style={{ marginTop: 18 }}>
            {[["Asientos", 11, 15], ["Almacenamiento", 32, 50], ["Llamadas a la API", 74, 100]].map(([l, v, m]) => <div key={l as string}><div className="fx-row" style={{ marginBottom: 6 }}><span className="fx-muted">{l}</span><span className="fx-spacer" /><b>{v} / {m}</b></div><Progress value={Math.round(((v as number) / (m as number)) * 100)} label={`${l}: ${v} de ${m}`} /></div>)}
          </div>
        </Card>
        <Card title="Método de pago"><div className="fx-row"><span className="t-card-ico"><CreditCard size={20} /></span><div><b>Visa •••• 4242</b><div className="fx-muted">Vence 08/28</div></div></div>
          <Button variant="outline" block style={{ marginTop: 16 }} onClick={() => toast("Método de pago actualizado")}>Actualizar tarjeta</Button></Card>
      </div>
      <h2 className="fx-card__title">Facturas</h2>
      <Table<Inv> rows={INV} rowKey={(r) => r.id} columns={[
        { key: "id", header: "Factura" }, { key: "date", header: "Fecha" },
        { key: "total", header: "Total", num: true, render: (r) => money(r.total) },
        { key: "status", header: "Estado", render: () => <Badge tone="ok" dot>Pagada</Badge> },
        { key: "dl", header: <span className="fx-sr">Descargar</span>, render: (r) => <Button size="sm" variant="ghost" onClick={() => invoice(r)} aria-label={`Descargar ${r.id}`}><Download size={15} /> CSV</Button> },
      ]} />
      <Modal open={open} onClose={() => setOpen(false)} title="Cambiar de plan" footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={apply} disabled={pick === plan}>Confirmar</Button></>}>
        <div className="fx-stack">{PLANS.map(([n, p, d]) => <label key={n} className="t-plan" data-on={pick === n}><Radio name="plan" checked={pick === n} onChange={() => setPick(n)} label={<span><b>{n}</b> · {money(p)}/mes<br /><span className="fx-muted">{d}</span></span>} /></label>)}</div>
      </Modal>
    </>
  );
}
