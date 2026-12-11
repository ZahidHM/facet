export const meta = { title: "Combobox · Autocompletado", group: "Formularios", desc: "Busca sin acentos ni mayúsculas, teclado completo, opción «Crear», carga asíncrona con estado cargando/vacío y valor controlado." };
import { useState } from "react";
import { Combobox, Field } from "@facet/react";

const paises = ["Argentina", "Bolivia", "Chile", "Colombia", "Costa Rica", "Ecuador", "España", "México", "Panamá", "Perú", "República Dominicana", "Uruguay", "Venezuela"];
const usuarios = [{ value: "1", label: "Álvaro Núñez", hint: "Diseño" }, { value: "2", label: "Beatriz Ocampo", hint: "Ingeniería" }, { value: "3", label: "Cristóbal Yáñez", hint: "Ventas" }, { value: "4", label: "Inés Ibáñez", hint: "Soporte" }];
const buscar = (q: string, signal: AbortSignal) => new Promise<typeof usuarios>((ok, no) => {
  const t = setTimeout(() => ok(usuarios.filter((u) => u.label.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().includes(q.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()))), 700);
  signal.addEventListener("abort", () => { clearTimeout(t); no(new DOMException("abort", "AbortError")); });
});

export default function Demo() {
  const [pais, setPais] = useState<string | null>("Perú");
  const [etiquetas, setEtiquetas] = useState(["Facturas", "Clientes"]);
  const [u, setU] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", alignItems: "start" }}>
      <Field label="País" hint={`Controlado: ${pais ?? "ninguno"}. Prueba «peru» o «republica».`}>{(id) => <Combobox id={id} options={paises} value={pais} onChange={setPais} placeholder="Elige un país" />}</Field>
      <Field label="Etiqueta (con «Crear»)" hint="Escribe algo nuevo y pulsa Intro.">{(id) => <Combobox id={id} options={etiquetas} onCreate={(t) => { setEtiquetas((e) => [...e, t]); }} placeholder="Etiqueta…" />}</Field>
      <Field label="Persona (asíncrono, 700 ms)" hint={u ? `Elegida: ${u}` : "Prueba «nunez» o «zzz» (vacío)."}>{(id) => <Combobox id={id} loadOptions={buscar} value={u} onChange={setU} placeholder="Buscar persona…" />}</Field>
      <Field label="Con error" error="Selecciona una opción.">{(id) => <Combobox id={id} options={paises} invalid placeholder="Obligatorio" />}</Field>
      <Field label="Deshabilitado" compact>{(id) => <Combobox id={id} options={paises} defaultValue="Chile" disabled />}</Field>
    </div>
  );
}
