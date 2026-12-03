import { useEffect } from "react";
import { Theme } from "@facet/react";
import { Dock, Footer, Nav } from "./sections/Chrome";
import { Landing } from "./pages/Landing";
import { Components } from "./pages/Components";
import { Templates } from "./pages/Templates";
import { Themes } from "./pages/Themes";
import { Docs } from "./pages/Docs";
import { Frameworks } from "./pages/Frameworks";
import { useRoute, useSite } from "./lib/site";

export function App() {
  const { theme } = useSite();
  const { page, sub } = useRoute();
  useEffect(() => {
    // el <body> hereda el fondo del tema para que no se vea un borde blanco al hacer overscroll
    document.documentElement.dataset.fxTheme = theme;
    document.documentElement.style.colorScheme = theme === "paper" || theme === "brutal" || theme === "mesh" || theme === "swiss" || theme === "nord" ? "light" : "dark";
  }, [theme]);
  useEffect(() => { const el = sub ? document.getElementById(sub) : null; if (el) el.scrollIntoView({ block: "start" }); else window.scrollTo(0, 0); }, [page, sub]);
  const View = { "": Landing, components: Components, templates: Templates, themes: Themes, docs: Docs, frameworks: Frameworks }[page] ?? Landing;
  return (
    <Theme id={theme} className="s-app">
      <a href="#main" className="fx-sr">Saltar al contenido</a>
      <Dock />
      <Nav page={page} />
      <main id="main"><View /></main>
      <Footer />
    </Theme>
  );
}
