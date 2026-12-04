export const meta = { title: "SpiralMenu · menú en espiral", group: "Navegación", desc: "Se despliega girando hacia afuera. Toca para abrir y elegir, o mantén y desliza sobre un ítem y suelta. Con `fixed` se ancla abajo en móvil." };
import { useState } from "react";
import { SpiralMenu } from "@facet/react";
import { Bell, CreditCard, Home, Send, Settings, User, Wallet } from "lucide-react";

const items = [
  { key: "home", label: "Inicio", icon: <Home /> }, { key: "wallet", label: "Billetera", icon: <Wallet /> },
  { key: "cards", label: "Tarjetas", icon: <CreditCard /> }, { key: "send", label: "Enviar", icon: <Send /> },
  { key: "alerts", label: "Avisos", icon: <Bell /> }, { key: "me", label: "Perfil", icon: <User /> }, { key: "cfg", label: "Ajustes", icon: <Settings /> },
];
export default function Demo() {
  const [last, setLast] = useState("—");
  return (
    <div style={{ display: "grid", gap: 8, justifyItems: "center" }}>
      <SpiralMenu items={items} onSelect={(it) => setLast(it.label)} />
      <span className="fx-muted" style={{ fontSize: 13 }}>Última sección: <b>{last}</b></span>
    </div>
  );
}
