export const meta = { title: "ConfettiBurst", group: "Gestos", desc: "Ráfaga de confeti en un canvas sobre la ventana, con los colores del tema. Se lanza al hacer clic o desde código con ref.fire(). Apagada con reduced-motion." };
import { useRef, useState } from "react";
import { Button, ConfettiBurst, type ConfettiHandle } from "@facet/react";

export default function Demo() {
  const ref = useRef<ConfettiHandle>(null), [paid, setPaid] = useState(false);
  return (
    <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center" }}>
      <ConfettiBurst on="click"><Button>Celebrar</Button></ConfettiBurst>
      <ConfettiBurst ref={ref} count={110} spread={160} power={1.2}>
        <Button variant="outline" onClick={() => { setPaid(true); ref.current?.fire(); }}>{paid ? "Pedido #4821 pagado" : "Pagar 84,90 €"}</Button>
      </ConfettiBurst>
    </div>
  );
}
