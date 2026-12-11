export const meta = { title: "CommandPalette · ⌘K", group: "Navegación", desc: "Paleta de comandos con búsqueda sin acentos, flechas, Enter y grupos. Con hotkey (por defecto) se abre con ⌘K o Ctrl K; esta demo la abre con el botón porque el sitio ya usa ese atajo." };
import { useState } from "react";
import { Button, CommandPalette, Kbd } from "@facet/react";

export default function Demo() {
  const [open, setOpen] = useState(false), [last, setLast] = useState("");
  const go = (t: string) => () => setLast(t);
  return (
    <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
      <Button onClick={() => setOpen(true)}>Abrir paleta <Kbd>⌘K</Kbd></Button>
      <p className="fx-muted">{last ? `Elegiste: ${last}` : "Prueba a escribir «cobro» o «config»."}</p>
      <CommandPalette open={open} onOpenChange={setOpen} hotkey={false} items={[
        { id: "n", label: "Nuevo cobro", group: "Acciones", kbd: "N", onSelect: go("Nuevo cobro") },
        { id: "f", label: "Crear factura", group: "Acciones", hint: "Para un cliente existente", kbd: "F", onSelect: go("Crear factura") },
        { id: "c", label: "Ir a clientes", group: "Ir a", onSelect: go("Clientes") },
        { id: "r", label: "Ir a reembolsos", group: "Ir a", onSelect: go("Reembolsos") },
        { id: "s", label: "Configuración", group: "Cuenta", kbd: ",", onSelect: go("Configuración") },
      ]} />
    </div>
  );
}
