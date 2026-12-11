export const meta = { title: "Card · variantes", group: "Contenedores", desc: "glass (por defecto), flat, elevated, outline y accent. En Liquid Glass y Aurora el vidrio es real (blur + brillo)." };
import { Button, Card } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))" }}>
      {(["glass", "flat", "elevated", "outline", "accent"] as const).map((v) => (
        <Card key={v} variant={v} title={v} action={<Button size="sm" variant={v === "accent" ? "outline" : "soft"}>Ver</Button>}>
          <p className="fx-muted">Tarjeta con encabezado, acción y cuerpo.</p>
        </Card>
      ))}
    </div>
  );
}
