export const meta = { title: "AsciiText · texto ASCII", group: "Texto", desc: "El texto se dibuja con caracteres que ondulan." };
import { AsciiText } from "@facet/react";

export default function Demo() {
  return <AsciiText text="FACET" cols={64} rows={13} />;
}
