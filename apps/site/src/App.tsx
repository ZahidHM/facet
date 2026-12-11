import { useEffect } from "react";
import { Theme } from "@facet/react";
import { themeById } from "@facet/core";
import { Footer, Nav } from "./sections/Chrome";
import { Dock } from "./sections/Dock";
import { Landing } from "./pages/Landing";
import { Components } from "./pages/Components";
import { Templates } from "./pages/Templates";
import { Themes } from "./pages/Themes";
import { Docs } from "./pages/Docs";
import { Frameworks } from "./pages/Frameworks";
import { Demo } from "./pages/Demo";
import { useRoute, useSite } from "./lib/site";

export function App() {
  const { theme } = useSite();
  const { page, sub } = useRoute();
  useEffect(() => {
    // <html> hereda el tema: sin borde de otro color al hacer overscroll en el móvil
    document.documentElement.dataset.fxTheme = theme;
    document.documentElement.style.colorScheme = themeById(theme).scheme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeById(theme).color.bg);
  }, [theme]);
  // al entrar a una sección (/componentes/tabs) se desplaza hasta ella y se reajusta cuando fuentes y demos terminan de cargar, salvo que la persona ya haya movido la página
  useEffect(() => {
    const el = page !== "demo" && sub ? document.getElementById(sub) : null;
    if (!el) {
      const docs = page === "componentes" && sub ? document.querySelector<HTMLElement>(".s-docs") : null;
      if (docs) { const t = Math.max(0, docs.getBoundingClientRect().top + scrollY - (innerWidth < 900 ? 117 : 150)); window.scrollTo(0, innerWidth < 900 ? t : Math.min(scrollY, t)); } else window.scrollTo(0, 0); return;
    }
    let moved = false; const stop = () => { moved = true; };
    addEventListener("wheel", stop, { passive: true }); addEventListener("touchstart", stop, { passive: true }); addEventListener("keydown", stop);
    const go = () => { if (!moved) el.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior }); };
    go(); document.fonts?.ready.then(() => requestAnimationFrame(go)); const t = [250, 700].map((ms) => setTimeout(go, ms));
    return () => { t.forEach(clearTimeout); removeEventListener("wheel", stop); removeEventListener("touchstart", stop); removeEventListener("keydown", stop); };
  }, [page, sub]);

  if (page === "demo") return <><Demo /><Dock /></>;
  const View = { "": Landing, componentes: Components, plantillas: Templates, temas: Themes, instalar: Docs, frameworks: Frameworks }[page] ?? Landing;
  return (
    <Theme id={theme} className="s-app">
      <a href="#main" className="fx-sr">Saltar al contenido</a>
      <Nav page={page} />
      <main id="main"><View /></main>
      <Footer />
      <Dock />
    </Theme>
  );
}
