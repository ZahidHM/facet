export const meta = { title: "useForm · validación", group: "Formularios", desc: "useForm + Form + FormField: validación síncrona y asíncrona, errores sin mover el layout, resumen accesible, foco al primer error y envío con estado." };
import { Button, DatePicker, Dropzone, Form, FormField, Input, SubmitButton, TimePicker, useForm } from "@facet/react";
import { useState } from "react";

const taken = ["ana@facet.dev", "luis@facet.dev"];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export default function Demo() {
  const [sent, setSent] = useState("");
  const form = useForm({
    initialValues: { nombre: "", email: "", fecha: null as Date | null, hora: null as string | null, adjuntos: [] as any[] },
    validate: {
      nombre: (v) => !v.trim() ? "Escribe tu nombre" : v.trim().length < 3 ? "Mínimo 3 letras" : undefined,
      email: [(v) => !v ? "Escribe tu correo" : !/^\S+@\S+\.\S+$/.test(v) ? "No parece un correo" : undefined, async (v) => { await wait(600); return taken.includes(v) ? "Ese correo ya tiene cuenta" : undefined; }],
      fecha: (v) => !v ? "Elige una fecha" : undefined,
      hora: (v) => !v ? "Elige una hora" : undefined,
      adjuntos: (v) => v.some((i: any) => i.error) ? "Quita los archivos con error" : undefined,
    },
    onSubmit: async (v) => { await wait(1200); setSent(`Enviado: ${v.nombre} · ${v.email} · ${v.fecha?.toLocaleDateString("es")} ${v.hora}`); form.reset(); },
  });
  return (
    <div style={{ maxWidth: 480 }}>
      <Form form={form}>
        <FormField name="nombre" label="Nombre">{(p) => <Input autoComplete="name" {...p} />}</FormField>
        <FormField name="email" label="Correo" hint="Prueba con ana@facet.dev (ya existe).">{(p) => <Input type="email" autoComplete="email" {...p} />}</FormField>
        <FormField name="fecha" label="Fecha de la visita">{(p) => <DatePicker {...p} min={new Date()} />}</FormField>
        <FormField name="hora" label="Hora">{(p) => <TimePicker {...p} minuteStep={15} min="08:00" max="20:00" />}</FormField>
        <FormField name="adjuntos" label="Adjuntos (opcional)">{({ value, onChange, ...p }) => <Dropzone {...p} value={value} onChange={onChange} accept=".pdf,image/*" maxSize={1048576} />}</FormField>
        <div style={{ display: "flex", gap: 8 }}>
          <SubmitButton pending="Enviando…">Reservar</SubmitButton>
          <Button variant="ghost" onClick={() => { form.reset(); setSent(""); }} disabled={!form.isDirty && !form.submitCount}>Limpiar</Button>
        </div>
        <p className="fx-muted" role="status">{sent}</p>
      </Form>
    </div>
  );
}
