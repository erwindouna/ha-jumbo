import "../src/panel";
import type { JumboPanel } from "../src/jumbo-panel";
import { createFakeHass, type Scenario } from "./fake-hass";

const params = new URLSearchParams(location.search);
const theme = params.get("theme") === "dark" ? "dark" : "light";
const language = params.get("lang") ?? "en";
const scenario = (params.get("scenario") ?? "ok") as Scenario;
const PREFIX = "/jumbo";

document.body.dataset.theme = theme;

/** Stand-in for Home Assistant's router: the panel path lives in the hash. */
const route = () => ({ prefix: PREFIX, path: location.hash.slice(1) || "/shop" });

const panel: JumboPanel = document.createElement("jumbo-panel");
panel.narrow = window.innerWidth < 870;
panel.hass = createFakeHass({ language, scenario, delay: Number(params.get("delay") ?? 300) });
panel.route = route();
document.querySelector("#panel")?.append(panel);

window.addEventListener("location-changed", () => {
  // The panel pushed /jumbo/<tab>; keep the demo page itself and move the tab to the hash.
  const tab = location.pathname.slice(PREFIX.length);
  history.replaceState(null, "", `/panel.html${location.search}#${tab}`);
  panel.route = route();
});
window.addEventListener("hashchange", () => {
  panel.route = route();
});
