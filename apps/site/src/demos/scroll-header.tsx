export const meta = { title: "ScrollHeader · cabecera que se esconde", group: "Navegación", desc: "Se oculta al bajar, vuelve al subir; con island es una barra flotante con el radio del tema. Úsala en la página, aquí solo se ve su forma." };
import { ScrollHeader } from "@facet/react";

export default function Demo() {
  return <div style={{ position: "relative", height: 120, overflow: "hidden", border: "1px solid var(--fx-line)", borderRadius: 12 }}>
    <ScrollHeader island><strong>Marca</strong><nav style={{ display: "flex", gap: 18, marginLeft: "auto", fontSize: 14 }}><a href="#a">Inicio</a><a href="#b">Precios</a><a href="#c">Contacto</a></nav></ScrollHeader>
  </div>;
}
