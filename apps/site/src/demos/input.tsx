export const meta = { title: "Input, Select y Textarea", group: "Formularios", desc: "Campos con etiqueta enlazada, ayuda, icono y estado inválido accesibles." };
import { Field, Input, Select, Textarea } from "@facet/react";
import { Search } from "lucide-react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))" }}>
      <Field label="Correo" hint="Nunca lo compartimos.">{(id) => <Input id={id} type="email" placeholder="tu@empresa.com" />}</Field>
      <Field label="Buscar">{(id) => <div className="fx-input-wrap"><Search aria-hidden /><Input id={id} placeholder="Buscar proyectos…" /></div>}</Field>
      <Field label="Plan">{(id) => <Select id={id} defaultValue="pro"><option value="free">Gratis</option><option value="pro">Pro</option><option value="team">Equipo</option></Select>}</Field>
      <Field label="Contraseña" error="Mínimo 8 caracteres.">{(id) => <Input id={id} type="password" defaultValue="abc" invalid />}</Field>
      <Field label="Deshabilitado">{(id) => <Input id={id} disabled defaultValue="Solo lectura" />}</Field>
      <Field label="Notas">{(id) => <Textarea id={id} placeholder="Escribe una nota…" />}</Field>
    </div>
  );
}
