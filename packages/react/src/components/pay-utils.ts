// Funciones puras de pagos (sin React): marca, Luhn, formato y vigencia de tarjeta.
export type CardBrand = "visa" | "mastercard" | "amex" | "card";
export const digits = (s: string) => s.replace(/\D/g, "");
export const cardBrand = (n: string): CardBrand => {
  const d = digits(n);
  return /^4/.test(d) ? "visa" : /^(5[1-5]|2[2-7])/.test(d) ? "mastercard" : /^3[47]/.test(d) ? "amex" : "card";
};
/** Algoritmo de Luhn: detecta errores de captura (no garantiza que la tarjeta exista). */
export const luhn = (n: string) => {
  const d = digits(n);
  if (d.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let x = +d[d.length - 1 - i];
    if (i % 2) { x *= 2; if (x > 9) x -= 9; }
    sum += x;
  }
  return sum % 10 === 0;
};
export const fmtCard = (n: string) => {
  const b = cardBrand(n), d = digits(n).slice(0, b === "amex" ? 15 : 16), out: string[] = [];
  let i = 0;
  for (const l of b === "amex" ? [4, 6, 5] : [4, 4, 4, 4]) { if (i >= d.length) break; out.push(d.slice(i, i + l)); i += l; }
  return out.join(" ");
};
export const fmtExp = (v: string) => { const d = digits(v).slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };
/** MM/AA vigente: la tarjeta vale hasta el último día del mes indicado. */
export const expValid = (v: string, now = new Date()) => {
  const m = /^(\d\d)\/(\d\d)$/.exec(v);
  return !!m && +m[1] >= 1 && +m[1] <= 12 && new Date(2000 + +m[2], +m[1], 1) > now;
};
export const money = (n: number, currency = "MXN") => new Intl.NumberFormat("es-MX", { style: "currency", currency }).format(n);
