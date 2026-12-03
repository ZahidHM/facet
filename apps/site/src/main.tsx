import "@fontsource-variable/inter";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/roboto-flex";
import "@fontsource-variable/source-sans-3";
import "@fontsource-variable/geist";
import "@facet/core/facet.css";
import "./site.css";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { SiteProvider } from "./lib/site";

createRoot(document.getElementById("root")!).render(<SiteProvider><App /></SiteProvider>);
