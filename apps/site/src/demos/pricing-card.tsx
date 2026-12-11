export const meta = { title: "PricingCard", group: "Contenedores", desc: "Plan de precios con insignia, plan destacado, lista de ventajas y llamada a la acción." };
import { Button, PricingCard } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))" }}>
      <PricingCard name="Gratis" price="0 €" per="/ mes" blurb="Para empezar." features={["50 cobros al mes", "Enlaces de pago", "Soporte por correo"]} cta={<Button variant="ghost">Empezar</Button>} />
      <PricingCard name="Negocio" price="19 €" per="/ mes" badge="Más elegido" featured blurb="Para vender cada día." features={["Cobros ilimitados", "Facturas con tu logo", "Hasta 3 personas"]} cta={<Button variant="primary">Probar 14 días</Button>} />
    </div>
  );
}
