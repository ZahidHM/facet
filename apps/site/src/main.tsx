import "@fontsource-variable/inter";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/space-grotesk";
import "@facet/core/facet.css";
import "./site.css";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { SiteProvider } from "./lib/site";

createRoot(document.getElementById("root")!).render(<SiteProvider><App /></SiteProvider>);
