import type { ReactNode } from "react";
import { themes } from "@facet/core";
import { Button } from "@facet/react";
import { Check, Copy } from "lucide-react";
import { useCopy } from "../lib/site";

export function ThemePills({ value, onChange, label = "Plantilla" }: { value: string; onChange: (id: string) => void; label?: string }) {
  return (
    <div className="s-pills" role="group" aria-label={label}>
      {themes.map((t) => (
        <button key={t.id} type="button" aria-pressed={t.id === value} onClick={() => onChange(t.id)}>
          <i style={{ background: `linear-gradient(135deg, ${t.color.accent} 50%, ${t.color.bg} 50%)` }} />{t.name}
        </button>
      ))}
    </div>
  );
}

export function Code({ code, title }: { code: string; title?: string }) {
  const { done, copy } = useCopy();
  return (
    <div className="s-code">
      <div className="s-code__bar"><span>{title}</span>
        <Button size="sm" variant="ghost" onClick={() => copy(code)} aria-label="Copiar código">{done === code ? <><Check size={14} /> Copiado</> : <><Copy size={14} /> Copiar</>}</Button>
      </div>
      <pre tabIndex={0}><code>{code}</code></pre>
    </div>
  );
}

export function SectionHead({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return <header className="s-head"><span className="fx-label">{eyebrow}</span><h2 className="fx-display fx-h2">{title}</h2>{children && <p className="fx-muted">{children}</p>}</header>;
}
