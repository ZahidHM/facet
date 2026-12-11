export const meta = { title: "PageFlip", group: "Gestos", desc: "Cuaderno que pasa hoja en 3D: arrastra desde el borde de la página, flechas del teclado o botones. En estrecho muestra una sola página." };
import { PageFlip } from "@facet/react";

const P = ({ t, children }: { t: string; children: string }) => <div><h3>{t}</h3><p>{children}</p></div>;
export default function Demo() {
  return (
    <PageFlip label="Diario de viaje: Lisboa" pages={[
      <P key="1" t="Lisboa, día 1">Aterrizamos a las 9:40. Tranvía 28 hasta Alfama, café en una pastelería sin nombre y primeros pasteles de nata. Calles empinadas, ropa tendida y fado en cada esquina.</P>,
      <P key="2" t="Presupuesto">Vuelos 186 €. Hostal Graça, 3 noches, 142 €. Comidas, unos 25 € al día. Tarjeta de transporte Viva Viagem: 6,80 €.</P>,
      <P key="3" t="Día 2: Belém">Torre de Belém por la mañana, monasterio de los Jerónimos, y la cola de los pasteles de Belém, que valió la pena.</P>,
      <P key="4" t="Mirador">Miradouro da Senhora do Monte al atardecer. Se ve todo el Tajo y los tejados naranjas. Llevar chaqueta.</P>,
      <P key="5" t="Día 3: Sintra">Tren desde Rossio, 40 minutos. Palacio da Pena sin niebla, jardines de Quinta da Regaleira y regreso agotados.</P>,
      <P key="6" t="Para volver">Probar el bacalhau à Brás en Cervejaria Ramiro, subir al Elevador de Santa Justa y escuchar fado en Tasca do Chico.</P>,
    ]} />
  );
}
