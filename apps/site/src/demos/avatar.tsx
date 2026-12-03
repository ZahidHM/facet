export const meta = { title: "Avatar y grupo", group: "Datos", desc: "Iniciales o imagen, tres tamaños, indicador de presencia y apilado." };
import { Avatar, AvatarGroup } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center" }}>
      <Avatar name="Ana Ruiz" size="sm" />
      <Avatar name="Luis Mora" online />
      <Avatar name="Sofía Paz" size="lg" />
      <AvatarGroup>{["Ana Ruiz", "Luis Mora", "Sofía Paz", "Iván Cruz", "Eva Nieto"].map((n) => <Avatar key={n} name={n} size="sm" />)}</AvatarGroup>
    </div>
  );
}
