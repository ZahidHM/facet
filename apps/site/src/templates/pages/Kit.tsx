import { useState } from "react";
import { Tabs } from "@facet/react";
import { GROUPS, demos } from "../../lib/demos";

/** Sección «Componentes» dentro de la propia app: el kit completo, en vivo y en el tema activo. */
export function Kit() {
  const [g, setG] = useState(GROUPS.find((x) => demos.some((d) => d.group === x))!);
  const items = GROUPS.filter((x) => demos.some((d) => d.group === x)).map((x) => ({ id: x, label: x }));
  return (
    <>
      <Tabs variant="line" items={items} defaultId={g} onChange={setG} />
      {demos.filter((d) => d.group === g).map(({ id, title, desc, Demo }) => (
        <section key={id} className="t-kit"><h2 className="fx-card__title">{title}</h2><p className="fx-muted">{desc}</p><div className="t-kit__live"><Demo /></div></section>
      ))}
    </>
  );
}
