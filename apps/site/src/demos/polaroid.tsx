export const meta = { title: "Polaroid", group: "Objetos", desc: "Foto instantánea con pie manuscrito, inclinación estable y elevación al pasar el ratón o enfocar." };
import { Polaroid } from "@facet/react";

const Escena = ({ a, b, c }: { a: string; b: string; c: string }) => (
  <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <rect width="100" height="100" fill={a} /><circle cx="72" cy="30" r="11" fill={c} />
    <path d="M0 70 28 42 50 64 70 46 100 74V100H0Z" fill={b} /><path d="M0 84C25 74 55 92 100 80V100H0Z" fill={`color-mix(in srgb, ${b} 70%, black)`} />
  </svg>
);

export default function Demo() {
  return (
    <div style={{ display: "flex", gap: 36, flexWrap: "wrap", padding: "12px 8px 20px" }}>
      <Polaroid caption="Cabo de Gata, agosto" date="14.08.2026" tape><Escena a="#d9a35b" b="#5b6b73" c="#f6e3b0" /></Polaroid>
      <Polaroid caption="Primera nevada" date="03.12.2026"><Escena a="#9db4c4" b="#e9eef2" c="#fff7e0" /></Polaroid>
      <Polaroid caption="Abuela Pilar y el huerto" date="verano del 94" tilt={-4}><Escena a="#bcc98f" b="#4f7a52" c="#f4dc7a" /></Polaroid>
    </div>
  );
}
