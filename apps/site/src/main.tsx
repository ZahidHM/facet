import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource-variable/archivo";
import "@fontsource-variable/inter";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/roboto-flex";
import "@fontsource-variable/geist";
import "@facet/core/facet.css";
import "./site.css";
import "./tailwind.css";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { SiteProvider } from "./lib/site";

createRoot(document.getElementById("root")!).render(<SiteProvider><App /></SiteProvider>);
