export const meta = { title: "TreeView · árbol", group: "Datos", desc: "Árbol WAI-ARIA: ↑↓, → expande o entra, ← pliega o sube, Inicio/Fin, * expande hermanos, escribe para saltar por texto. Selección única o múltiple y carga perezosa de hijos." };
import { useState } from "react";
import { TreeView, type TreeNode } from "@facet/react";

const f = (d: string) => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const folder = f("M2 4.5A1.5 1.5 0 0 1 3.5 3h2.8l1.4 1.5h4.8A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5z"), file = f("M4 2.5h5l3 3v8H4zM9 2.5v3h3");
const tree: TreeNode[] = [
  { id: "src", label: "src", icon: folder, children: [
    { id: "components", label: "components", icon: folder, children: [{ id: "button", label: "button.tsx", icon: file }, { id: "layout", label: "layout.tsx", icon: file }, { id: "form", label: "form.tsx", icon: file }] },
    { id: "lib", label: "lib", icon: folder, children: [{ id: "cx", label: "cx.ts", icon: file }] },
    { id: "index", label: "index.ts", icon: file },
  ] },
  { id: "pkg", label: "package.json", icon: file }, { id: "node", label: "node_modules", icon: folder, lazy: true },
  { id: "secret", label: ".env (sin acceso)", icon: file, disabled: true },
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export default function Demo() {
  const [sel, setSel] = useState<string[]>(["button"]), [multi, setMulti] = useState<string[]>([]);
  return (
    <div style={{ textAlign: "left", display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))" }}>
      <div><p className="fx-muted">Selección única + carga perezosa (node_modules tarda 900 ms y falla la primera vez).</p>
        <TreeView nodes={tree} selected={sel} onSelectedChange={setSel} defaultExpanded={["src", "components"]} label="Archivos del proyecto"
          loadChildren={async (n) => { await wait(900); if (!(globalThis as { __fxTry?: boolean }).__fxTry) { (globalThis as { __fxTry?: boolean }).__fxTry = true; throw new Error("x"); } return [{ id: `${n.id}/react`, label: "react", icon: folder }, { id: `${n.id}/vite`, label: "vite", icon: folder }]; }} />
        <p className="fx-muted">Seleccionado: {sel.join(", ") || "nada"}</p></div>
      <div><p className="fx-muted">Selección múltiple (Espacio o clic).</p>
        <TreeView nodes={tree.slice(0, 2)} selectionMode="multiple" selected={multi} onSelectedChange={setMulti} defaultExpanded={["src"]} label="Selección múltiple" />
        <p className="fx-muted">{multi.length} elementos</p></div>
    </div>
  );
}
