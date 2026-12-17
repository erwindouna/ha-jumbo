import "../src/index";
import type { JumboCard } from "../src/jumbo-card";
import { createFakeHass, type Scenario } from "./fake-hass";

/** Minimal stand-in for Home Assistant's card container. */
class DemoHaCard extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>
      :host {
        display: block;
        background: var(--ha-card-background, var(--card-background-color));
        color: var(--primary-text-color);
        border-radius: var(--ha-card-border-radius, 12px);
        border: 1px solid var(--ha-card-border-color, var(--divider-color));
      }
    </style><slot></slot>`;
  }
}
customElements.define("ha-card", DemoHaCard);

const params = new URLSearchParams(location.search);
const theme = params.get("theme") === "dark" ? "dark" : "light";
const language = params.get("lang") ?? "en";
const scenario = (params.get("scenario") ?? "ok") as Scenario;

document.body.dataset.theme = theme;
if (params.has("accent")) {
  document.body.style.setProperty("--jumbo-card-accent-color", "#fdc513");
  document.body.style.setProperty("--jumbo-card-on-accent-color", "#1c1c1c");
}

const card: JumboCard = document.createElement("jumbo-card");
card.setConfig({ type: "custom:jumbo-card" });
const delay = Number(params.get("delay") ?? 350);
card.hass = createFakeHass({ language, scenario, delay });
document.querySelector("#card")?.append(card);

const controls = document.querySelector("#controls");
if (controls) {
  const link = (label: string, changes: Record<string, string | null>): string => {
    const next = new URLSearchParams(location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }
    return `<a href="?${next.toString()}">${label}</a>`;
  };
  controls.innerHTML = [
    link("Light", { theme: "light" }),
    link("Dark", { theme: "dark" }),
    link("English", { lang: "en" }),
    link("Nederlands", { lang: "nl" }),
    link("Theme accent", { accent: null }),
    link("Yellow accent", { accent: "1" }),
    link("Normal", { scenario: null }),
    link("Empty account", { scenario: "empty" }),
    link("Failing changes", { scenario: "fail_changes" }),
    link("Not set up", { scenario: "not_set_up" }),
    link("Not loaded", { scenario: "not_loaded" }),
  ].join(" · ");
}
