export const meta = { title: "NotebookPage · hoja de cuaderno", group: "Objetos", desc: "Hoja con espiral agujereada por máscara, margen rojo y líneas, cuadrícula o puntos alineados al texto." };
import { NotebookPage } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: 28, width: "100%", maxWidth: 880, alignItems: "start", textAlign: "left" }}>
      <NotebookPage title="Lista del viaje" date="Lisboa · 18 dic">
        <ul><li>Billetes de tren (impresos)</li><li>Cargador y adaptador</li><li>Reservar cena en Alfama</li><li>Cambiar 100 € en efectivo</li><li>Descargar el mapa sin conexión</li></ul>
      </NotebookPage>
      <NotebookPage ruled="grid" title="Medidas de la estantería" date="sábado">
        <p>Ancho: 142 cm</p><p>Alto: 210 cm</p><p>Fondo: 32 cm</p><p>Baldas: 5 (una cada 38 cm)</p>
      </NotebookPage>
      <NotebookPage ruled="dots" spiral={false} title="Ideas" date="sin fecha"><p>App para repartir los gastos del piso. ¿Cobro por zona?</p></NotebookPage>
    </div>
  );
}
