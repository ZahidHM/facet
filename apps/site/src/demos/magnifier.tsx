export const meta = { title: "Magnifier", group: "Gestos", desc: "Lupa circular sobre una imagen: sigue al puntero, en táctil se eleva sobre el dedo; con teclado, flechas para mover, + y − para el zoom, Esc para ocultarla." };
import { Magnifier } from "@facet/react";

const streets = Array.from({ length: 14 }, (_, i) => `<path d="M${i * 60 - 20} 0L${i * 60 + 80} 450" stroke="#c9c2b0" stroke-width="${i % 4 === 0 ? 7 : 3}" fill="none"/>`).join("");
const cross = Array.from({ length: 8 }, (_, i) => `<path d="M0 ${i * 60 + 20}L600 ${i * 60 - 10}" stroke="#d9d3c3" stroke-width="3" fill="none"/>`).join("");
const names = ["Calle del Pez", "Plaza del Carmen", "Calle Fuencarral", "Calle Barquillo", "Gran Vía", "Calle Hortaleza", "Calle de Atocha"].map((t, i) => `<text x="${40 + (i % 3) * 190}" y="${60 + i * 56}" font-family="Georgia,serif" font-size="9" fill="#5b5648" transform="rotate(-4 ${40 + (i % 3) * 190} ${60 + i * 56})">${t}</text>`).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#eee8d8"/><rect x="40" y="260" width="150" height="120" rx="10" fill="#bcd6b0"/><path d="M0 340C150 300 300 400 600 330V450H0z" fill="#a9cbe0"/>${streets}${cross}${names}<circle cx="410" cy="150" r="9" fill="#d24b3a"/><text x="424" y="154" font-family="Georgia,serif" font-size="11" fill="#2d2a22">Cafetería Federal, abierta hasta las 20:00</text></svg>`;
const src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
export default function Demo() {
  return (
    <div style={{ maxWidth: 560, display: "grid", gap: 10 }}>
      <Magnifier src={src} alt="Plano del barrio de Malasaña" zoom={3} lens={150} aspect="4 / 3" />
      <p className="fx-muted" style={{ margin: 0 }}>Pasa el puntero sobre el plano para leer los nombres de las calles.</p>
    </div>
  );
}
