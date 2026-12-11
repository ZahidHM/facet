export const meta = { title: "ParticleChart · gráfico de partículas", group: "Gráficos", desc: "Tres variantes (area, bars, line): las partículas se llenan sobre los datos, el puntero las aparta y muestra el valor. Canvas." };
import { ParticleChart } from "@facet/react";

const labels = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"], data = [12, 18, 15, 26, 22, 34, 30, 41, 38, 52, 47, 60];
export default function Demo() {
  return (
    <div style={{ width: "100%", display: "grid", gap: 22 }}>
      {(["bars", "area", "line"] as const).map((v) => <div key={v}><small className="fx-muted">variant="{v}"</small><ParticleChart variant={v} label="Visitas por mes" unit=" mil" labels={labels} data={data} /></div>)}
    </div>
  );
}
