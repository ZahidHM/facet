import type { ReactNode } from "react";
import { Button } from "@facet/react";
import { Check, Copy } from "lucide-react";
import { useCopy } from "../lib/site";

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

export function PageHead({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return <header className="s-head"><h1 className="fx-display s-h1">{title}</h1>{children && <p className="s-lead">{children}</p>}</header>;
}
