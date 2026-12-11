export const meta = { title: "Marker y formas del mapa", group: "Mapas", desc: "Marcadores con color, icono y popup, uno arrastrable (ratón o flechas), agrupación por rejilla con contador que acerca, y Polyline, Polygon y Circle en SVG." };
import { useState } from "react";
import { Circle, Map, Marker, MarkerCluster, Polygon, Polyline, type LatLng } from "@facet/react";

const base: LatLng = [19.4326, -99.1332];
const nube: LatLng[] = Array.from({ length: 40 }, (_, i) => [base[0] + Math.sin(i * 2.4) * 0.05 * (1 + (i % 5) / 3), base[1] + Math.cos(i * 1.7) * 0.06 * (1 + (i % 4) / 3)]);

export default function Demo() {
  const [pin, setPin] = useState<LatLng>([19.4, -99.17]), [zona, setZona] = useState(false);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Map defaultCenter={base} defaultZoom={11} height={460} label="Marcadores y formas">
        <Polygon points={[[19.46, -99.2], [19.5, -99.12], [19.43, -99.08], [19.4, -99.15]]} color="var(--fx-ok)" label="Zona de reparto" onClick={() => setZona(z => !z)} />
        <Circle lat={19.3} lng={-99.1} radius={4000} color="var(--fx-warn)" dashed label="Radio de 4 km" />
        <Polyline points={[[19.36, -99.26], [19.4, -99.2], [19.43, -99.13], [19.48, -99.05]]} color="var(--fx-accent)" width={4} label="Ruta 12" />
        <MarkerCluster>
          {nube.map((p, i) => <Marker key={i} lat={p[0]} lng={p[1]} title={`Punto ${i + 1}`} color={i % 3 ? undefined : "var(--fx-warn)"} />)}
        </MarkerCluster>
        <Marker lat={pin[0]} lng={pin[1]} draggable color="var(--fx-bad)" label="Arrástrame" title="Marcador arrastrable" onDragEnd={(a, b) => setPin([a, b])} icon={<b>A</b>} />
        <Marker lat={19.5} lng={-99.05} popup={<><strong>Bodega norte</strong><p>Abierto 8:00 a 20:00</p></>} label="Bodega" />
      </Map>
      <p className="fx-muted" style={{ margin: 0 }}>Pin arrastrable en {pin[0].toFixed(4)}, {pin[1].toFixed(4)} (enfócalo y usa flechas; Mayús = salto grande). Zona de reparto {zona ? "seleccionada" : "sin seleccionar"} (haz clic en ella). Acerca para deshacer los grupos.</p>
    </div>
  );
}
