export const meta = { title: "Modal", group: "Feedback", desc: "Sobre <dialog> nativo: foco atrapado, Esc, clic fuera y animación de entrada." };
import { useState } from "react";
import { Button, Field, Input, Modal } from "@facet/react";

export default function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Abrir modal</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Invitar a tu equipo"
        footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={() => setOpen(false)}>Enviar invitación</Button></>}>
        <Field label="Correo" hint="Recibirá un enlace de acceso.">{(id) => <Input id={id} type="email" placeholder="nombre@empresa.com" />}</Field>
      </Modal>
    </>
  );
}
