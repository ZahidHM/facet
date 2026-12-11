export const meta = { title: "BentoGrid", group: "Contenedores", desc: "Tarjetas de tamaños distintos con foco que sigue al puntero; en móvil, una columna." };
import { AreaChart, BentoCard, BentoGrid, Counter } from "@facet/react";

export default function Demo() {
  return (
    <BentoGrid>
      <BentoCard size="big" title="Cobra en segundos" visual={<div style={{ width: "100%" }}><AreaChart label="Cobros" height={140} smooth data={[4, 6, 5, 9, 8, 12, 11, 16, 15, 21]} /></div>}>Tus clientes pagan con un enlace; tú ves el dinero entrar.</BentoCard>
      <BentoCard title="Comisión" visual={<b className="fx-display" style={{ fontSize: "2.6rem" }}><Counter value={1} suffix=" %" /></b>}>Sin cuota mensual.</BentoCard>
      <BentoCard title="Países" visual={<b className="fx-display" style={{ fontSize: "2.6rem" }}><Counter value={42} /></b>}>Con su moneda local.</BentoCard>
      <BentoCard size="wide" title="Hecho para equipos">Roles, firma de dos personas y registro de cada cambio.</BentoCard>
    </BentoGrid>
  );
}
