export const meta = { title: "LetterGlitch · letras en glitch", group: "Fondos", desc: "Rejilla de letras que cambian de color al azar. Canvas." };
import { LetterGlitch } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <LetterGlitch />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>LetterGlitch</b>
    </div>
  );
}
