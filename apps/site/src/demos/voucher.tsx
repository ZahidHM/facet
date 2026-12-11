export const meta = { title: "Voucher · cheque y bono", group: "Objetos", desc: "Cheque o bono con el importe escrito en letra (ver importeEnLetra), guilloche de fondo, firma manuscrita y línea de lectura." };
import { Voucher, importeEnLetra } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 24 }}>
      <Voucher issuer="Caja Rural del Ebro" number="004218" place="Zaragoza" date="9 de diciembre de 2026" payee="Mariano Lacambra Sáenz" concept="Reforma cocina, 2.º pago" amount={1250.4} signer="J. Arenas" />
      <Voucher kind="bono" tone="ok" issuer="Librería Trama" number="00731" date="válido hasta 31/03/2027" payee="Inés Calderón" concept="Bono regalo" amount={50} signer="Trama" />
      <p className="fx-muted" style={{ margin: 0 }}>{[21, 1_000_000, 101, 2_021.01].map((n) => importeEnLetra(n)).join(" · ")}</p>
    </div>
  );
}
