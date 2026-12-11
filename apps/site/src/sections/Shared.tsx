import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@facet/react";
import { Check, Code2, Copy } from "lucide-react";
import { useCopy } from "../lib/site";

/* Resaltado con Shiki (tema synthwave-84: su paleta, sin el brillo neón). Se carga bajo demanda; mientras tanto se ve el texto plano. */
const langOf = (title = "") => (/\.tsx?$/.test(title) ? "tsx" : /\.html$/.test(title) ? "html" : /\.css$/.test(title) ? "css" : title === "terminal" ? "bash" : "text");
let hl: Promise<(code: string, lang: string) => string> | undefined;
const highlighter = () => (hl ??= (async () => {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }, theme, tsx, html, css, bash] = await Promise.all([
    import("shiki/core"), import("shiki/engine/javascript"), import("shiki/themes/synthwave-84.mjs"),
    import("shiki/langs/tsx.mjs"), import("shiki/langs/html.mjs"), import("shiki/langs/css.mjs"), import("shiki/langs/bash.mjs"),
  ]);
  const h = await createHighlighterCore({ themes: [theme.default], langs: [tsx.default, html.default, css.default, bash.default], engine: createJavaScriptRegexEngine() });
  return (code, lang) => h.codeToHtml(code, { lang, theme: "synthwave-84" });
})());

export function Code({ code, title }: { code: string; title?: string }) {
  const { done, copy } = useCopy();
  const [html, setHtml] = useState("");
  const lang = langOf(title);
  useEffect(() => {
    let live = true;
    setHtml("");
    if (lang !== "text") highlighter().then((f) => live && setHtml(f(code, lang))).catch(() => {});
    return () => { live = false; };
  }, [code, lang]);
  return (
    <div className="s-code">
      <div className="s-code__bar"><span className="s-code__t"><Code2 size={15} aria-hidden />{title}</span>
        <Button size="sm" variant="ghost" onClick={() => copy(code)} aria-label="Copiar código">{done === code ? <><Check size={14} /> Copiado</> : <><Copy size={14} /> Copiar</>}</Button>
      </div>
      {html ? <div className="s-code__hl" tabIndex={0} dangerouslySetInnerHTML={{ __html: html }} /> : <pre tabIndex={0}><code>{code}</code></pre>}
    </div>
  );
}

export function PageHead({ title, children, eyebrow, meta }: { title: ReactNode; children?: ReactNode; eyebrow?: ReactNode; meta?: ReactNode[] }) {
  return (
    <header className="s-head" data-rich={eyebrow ? "" : undefined}>
      {eyebrow && <span className="s-head__eyebrow fx-label">{eyebrow}</span>}
      <h1 className="fx-display s-h1">{title}</h1>
      {children && <p className="s-lead">{children}</p>}
      {meta && <ul className="s-head__meta" aria-label="Resumen">{meta.map((m, i) => <li key={i}>{m}</li>)}</ul>}
    </header>
  );
}
