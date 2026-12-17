import "./editor";
import "./jumbo-card";
import { createLocalize } from "./i18n";

const localize = createLocalize(document.documentElement.lang || navigator.language);

window.customCards ??= [];
if (!window.customCards.some((card) => card.type === "jumbo-card")) {
  window.customCards.push({
    type: "jumbo-card",
    name: "Jumbo",
    description: localize("card.description"),
    preview: false,
    documentationURL: "https://github.com/erwindouna/ha-jumbo",
  });
}
