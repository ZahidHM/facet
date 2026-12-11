export const meta = { title: "Dock · estilo macOS", group: "Navegación", desc: "Los iconos crecen según la cercanía del puntero. En táctil es una barra normal." };
import { Dock } from "@facet/react";
import { Home, Mail, Music, Search, Settings, Camera } from "lucide-react";

export default function Demo() {
  const I = [[Home, "Inicio"], [Search, "Buscar"], [Mail, "Correo"], [Music, "Música"], [Camera, "Cámara"], [Settings, "Ajustes"]] as const;
  return <Dock items={I.map(([C, l]) => ({ key: l, label: l, icon: <C /> }))} />;
}
