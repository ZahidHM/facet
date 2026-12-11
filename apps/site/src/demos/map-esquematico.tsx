export const meta = { title: "SchematicMap", group: "Mapas", desc: "Mapa esquemático sin red: SVG con puntos, rutas y zonas proyectados desde lat/lng sobre una cuadrícula. Para logística, reparto y tiendas: tooltip, selección, leyenda que filtra y teclado." };
import { useState } from "react";
import { SchematicMap } from "@facet/react";

const puntos = [
  { id: "cdmx", lat: 19.43, lng: -99.13, label: "CDMX", value: 940, group: "Centro de distribución" },
  { id: "gdl", lat: 20.67, lng: -103.35, label: "Guadalajara", value: 520, group: "Centro de distribución" },
  { id: "mty", lat: 25.67, lng: -100.31, label: "Monterrey", value: 610, group: "Centro de distribución" },
  { id: "pue", lat: 19.04, lng: -98.2, label: "Puebla", value: 180, group: "Sucursal" },
  { id: "que", lat: 20.59, lng: -100.39, label: "Querétaro", value: 240, group: "Sucursal" },
  { id: "slp", lat: 22.15, lng: -100.98, label: "San Luis", value: 120, group: "Sucursal" },
  { id: "mer", lat: 20.97, lng: -89.62, label: "Mérida", value: 90, group: "Retraso", color: "var(--fx-bad)" },
  { id: "oax", lat: 17.07, lng: -96.72, label: "Oaxaca", value: 60, group: "Retraso", color: "var(--fx-bad)" },
];
const rutas = [
  { id: "r1", label: "CDMX a Monterrey", points: [[19.43, -99.13], [20.59, -100.39], [22.15, -100.98], [25.67, -100.31]] as [number, number][] },
  { id: "r2", label: "CDMX a Guadalajara", points: [[19.43, -99.13], [20.67, -103.35]] as [number, number][], color: "var(--fx-ok)" },
  { id: "r3", label: "CDMX a Mérida (retrasada)", points: [[19.43, -99.13], [19.04, -98.2], [17.07, -96.72], [20.97, -89.62]] as [number, number][], dashed: true, color: "var(--fx-bad)" },
];
const zonas = [{ id: "z1", label: "Zona Bajío", points: [[21.5, -102.5], [21.5, -99.8], [20.0, -99.8], [20.0, -102.5]] as [number, number][], color: "var(--fx-warn)" }];

export default function Demo() {
  const [sel, setSel] = useState<string | null>("cdmx");
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 860 }}>
      <SchematicMap points={puntos} routes={rutas} zones={zonas} selected={sel} onSelect={setSel} label="Red logística" />
      <p className="fx-muted" style={{ margin: 0 }}>Seleccionado: {sel ?? "nada"}. Pasa el cursor o enfoca con Tab; Enter selecciona, Esc limpia. La leyenda oculta grupos. Funciona sin conexión.</p>
    </div>
  );
}
