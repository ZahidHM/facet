export const meta = { title: "Breadcrumb y paginación", group: "Navegación", desc: "Ruta con aria-current y paginador controlado." };
import { useState } from "react";
import { Breadcrumb, Pagination } from "@facet/react";

export default function Demo() {
  const [page, setPage] = useState(2);
  return (
    <div style={{ display: "grid", gap: 18 }}>
      <Breadcrumb items={[{ label: "Inicio", href: "#/" }, { label: "Proyectos", href: "#/components" }, { label: "Facet" }]} />
      <Pagination page={page} pages={5} onChange={setPage} />
    </div>
  );
}
