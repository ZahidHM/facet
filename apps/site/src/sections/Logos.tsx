/** Marcas de los frameworks como SVG propios (sin dependencias). Ant Design, Svelte y CSS usan un monograma neutro: no se reproduce su logotipo. */
const P: Record<string, { c: string; d: string }> = {
  tailwind: { c: "#06B6D4", d: "M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z" },
  vue: { c: "#42B883", d: "M24 1.61h-9.94L12 5.16 9.94 1.61H0l12 20.78L24 1.61zM12 14.08 5.16 2.23h4.43L12 6.41l2.41-4.18h4.43L12 14.08z" },
  angular: { c: "#DD0031", d: "M16.712 17.711H7.288l-1.204 2.916L12 24l5.916-3.373-1.204-2.916zM14.692 0l7.832 16.855.814-12.856L14.692 0zM9.308 0L.662 3.999l.814 12.856L9.308 0zm-.405 13.93h6.198L12.004 6.73 8.903 13.93z" },
  shadcn: { c: "currentColor", d: "M22.219 11.784 11.784 22.219c-.407.407-.407 1.068 0 1.476.407.407 1.068.407 1.476 0L23.695 13.26c.407-.408.407-1.069 0-1.476-.408-.407-1.069-.407-1.476 0ZM20.132.305.305 20.132c-.407.407-.407 1.068 0 1.476.408.407 1.069.407 1.476 0L21.608 1.781c.407-.407.407-1.068 0-1.476-.408-.407-1.069-.407-1.476 0Z" },
};

const Tile = ({ t, c, size }: { t: string; c: string; size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden focusable="false"><rect width="24" height="24" rx="6" fill={c} /><text x="12" y="16.2" textAnchor="middle" fontSize={t.length > 2 ? 8.5 : 12} fontWeight="700" fontFamily="system-ui, sans-serif" fill="#fff">{t}</text></svg>
);

export function FwLogo({ id, size = 22 }: { id: string; size?: number }) {
  if (id === "react") return (
    <svg width={size} height={size} viewBox="-12 -12 24 24" aria-hidden focusable="false" fill="none" stroke="#149ECA" strokeWidth="1.1"><circle r="2" fill="#149ECA" stroke="none" /><ellipse rx="10.5" ry="4.2" /><ellipse rx="10.5" ry="4.2" transform="rotate(60)" /><ellipse rx="10.5" ry="4.2" transform="rotate(120)" /></svg>
  );
  if (id === "antd") return <Tile t="A" c="#1677FF" size={size} />;
  if (id === "css") return <Tile t="CSS" c="#2965F1" size={size} />;
  if (id === "svelte") return <Tile t="S" c="#FF3E00" size={size} />;
  const p = P[id]; if (!p) return null;
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden focusable="false" fill={p.c}><path d={p.d} /></svg>;
}
