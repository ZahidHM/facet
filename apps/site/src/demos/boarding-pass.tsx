export const meta = { title: "BoardingPass · billete", group: "Objetos", desc: "Billete de tren o avión con origen y destino, horas, coche y asiento, y marca generada de forma determinista a partir del localizador." };
import { BoardingPass } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 28, justifyItems: "center" }}>
      <BoardingPass mode="tren" operator="Alta Velocidad" number="AV 03140" date="Vie 11 dic 2026" duration="2 h 21 min" passenger="Marta Quiroga Ibáñez" code="8XK4PQ"
        from={{ code: "MAD", city: "Madrid Atocha", time: "08:30" }} to={{ code: "BCN", city: "Barcelona Sants", time: "10:51" }} rows={[["Coche", "7"], ["Asiento", "12C"], ["Clase", "Turista"]]} />
      <BoardingPass mode="avion" tone="warn" operator="Iberia Norte" number="IN 4412" date="Dom 13 dic 2026" duration="1 h 35 min" passenger="Andrés Villalba" code="QZ7V19"
        from={{ code: "BIO", city: "Bilbao", time: "17:05" }} to={{ code: "TFN", city: "Tenerife Norte", time: "18:40" }} rows={[["Puerta", "B14"], ["Asiento", "23A"], ["Embarque", "16:25"]]} />
    </div>
  );
}
