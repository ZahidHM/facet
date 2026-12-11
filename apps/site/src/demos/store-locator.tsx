export const meta = { title: "StoreLocator", group: "Mapas", desc: "Localizador de sucursales: lista filtrable (búsqueda sin acentos y categorías) sincronizada con el mapa; seleccionar en uno centra y resalta en el otro. En móvil la lista es un panel inferior. Admite mapa de teselas o esquemático." };
import { useState } from "react";
import { Button, StoreLocator, type Place } from "@facet/react";

const lugares: Place[] = [
  { id: "1", name: "Centro Histórico", address: "Av. 5 de Mayo 20", category: "Tienda", status: "Abierto hasta 21:00", lat: 19.4337, lng: -99.1386, phone: "55 5512 0001" },
  { id: "2", name: "Polanco", address: "Av. Presidente Masaryk 360", category: "Tienda", status: "Abierto hasta 22:00", lat: 19.4333, lng: -99.1953 },
  { id: "3", name: "Coyoacán", address: "Calle Francisco Sosa 12", category: "Tienda", status: "Cierra pronto", lat: 19.3467, lng: -99.1617 },
  { id: "4", name: "Santa Fe", address: "Vasco de Quiroga 3800", category: "Outlet", status: "Abierto hasta 20:00", lat: 19.3598, lng: -99.2593 },
  { id: "5", name: "Bodega Azcapotzalco", address: "Calz. Vallejo 1090", category: "Recoger pedido", status: "Lun a vie, 9:00 a 18:00", lat: 19.4851, lng: -99.1873 },
  { id: "6", name: "Aeropuerto T1", address: "Sala A, planta baja", category: "Recoger pedido", status: "24 horas", lat: 19.4361, lng: -99.0719 },
  { id: "7", name: "Satélite", address: "Circuito Centro Comercial 2251", category: "Outlet", status: "Abierto hasta 21:00", lat: 19.5099, lng: -99.2347 },
];

export default function Demo() {
  const [sch, setSch] = useState(false), [sel, setSel] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Button size="sm" variant="ghost" onClick={() => setSch(s => !s)}>{sch ? "Usar teselas" : "Usar mapa esquemático"}</Button>
        <span className="fx-muted">Elegido: {lugares.find(l => l.id === sel)?.name ?? "ninguno"}</span>
      </div>
      <StoreLocator places={lugares} selected={sel} onSelect={setSel} mode={sch ? "schematic" : "tiles"} title="Nuestras sucursales" height={520} />
    </div>
  );
}
