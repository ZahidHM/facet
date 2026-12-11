export const meta = { title: "Map", group: "Mapas", desc: "Mapa deslizante sin dependencias: teselas raster (OpenStreetMap por defecto, con atribución), arrastre con inercia, rueda, pinza, doble clic, teclado y botones. Si no hay red, el fondo y los marcadores siguen ahí. En temas oscuros las teselas se adaptan solas." };
import { useRef, useState } from "react";
import { Button, Map, Marker, type MapApi, type MapView } from "@facet/react";

const CIUDADES: { n: string; p: [number, number] }[] = [
  { n: "Ciudad de México", p: [19.4326, -99.1332] }, { n: "Bogotá", p: [4.711, -74.0721] }, { n: "Lima", p: [-12.0464, -77.0428] }, { n: "Buenos Aires", p: [-34.6037, -58.3816] }, { n: "Madrid", p: [40.4168, -3.7038] },
];

export default function Demo() {
  const api = useRef<MapApi | null>(null), [v, setV] = useState<MapView>({ center: [19.4326, -99.1332], zoom: 11 }), [click, setClick] = useState("");
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {CIUDADES.map(c => <Button key={c.n} size="sm" variant="ghost" onClick={() => api.current?.flyTo(c.p[0], c.p[1], 11)}>{c.n}</Button>)}
      </div>
      <Map center={v.center} zoom={v.zoom} onViewChange={setV} apiRef={api} locate label="Mapa de ciudades" onMapClick={(a, b) => setClick(`${a.toFixed(4)}, ${b.toFixed(4)}`)} height={440}>
        <Marker lat={19.4326} lng={-99.1332} label="Zócalo" popup={<><strong>Zócalo</strong><p>Plaza de la Constitución</p></>} />
      </Map>
      <p className="fx-muted" style={{ margin: 0 }}>Centro {v.center[0].toFixed(3)}, {v.center[1].toFixed(3)} · zoom {v.zoom.toFixed(1)}{click && ` · último clic ${click}`}. Arrastra, usa la rueda, pellizca, doble clic, o enfoca el mapa y usa flechas y +/−.</p>
    </div>
  );
}
