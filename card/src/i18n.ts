import type { HomeAssistant } from "./types";

const en = {
  "card.name": "Jumbo",
  "card.description": "Search products and manage your Jumbo basket.",
  "tab.search": "Search",
  "tab.basket": "Basket",
  "tab.earlier": "Previously bought",
  "tab.lists": "Lists",
  "tab.basket_count": "{count} in basket",
  "search.label": "Search products",
  "search.placeholder": "What are you looking for?",
  "search.submit": "Search",
  "search.clear": "Clear search",
  "search.suggestions": "Suggestions",
  "search.start_title": "Find your groceries",
  "search.start_text": "Search for a product to add it to your basket.",
  "search.empty_title": "Nothing found",
  "search.empty_text": 'No products match "{query}".',
  "search.results": "{count} results",
  "products.load_more": "Load more",
  "products.loading": "Loading…",
  "products.shown": "{shown} of {total}",
  "product.add": "Add {title} to basket",
  "product.increase": "One more of {title}",
  "product.decrease": "One less of {title}",
  "product.remove": "Remove {title} from basket",
  "product.quantity": "Quantity of {title}: {quantity}",
  "product.unavailable": "Unavailable",
  "product.promo": "Offer",
  "product.unknown": "Unknown product",
  "product.old_price": "Was {price}",
  "product.price_now": "Now {price}",
  "basket.empty_title": "Your basket is empty",
  "basket.empty_text": "Add products from Search, Previously bought or your lists.",
  "basket.lines": "Products in your basket",
  "basket.item_total": "Products",
  "basket.discount": "Discount",
  "basket.total": "Total",
  "basket.minimum_title": "Home delivery",
  "basket.minimum_reached": "Minimum order amount of {amount} reached",
  "basket.minimum_remaining": "{remaining} more for the minimum of {amount}",
  "basket.updating": "Updating…",
  "earlier.empty_title": "Nothing bought yet",
  "earlier.empty_text": "Products you bought before show up here.",
  "lists.empty_title": "No lists",
  "lists.empty_text": "Lists you make in the Jumbo app show up here.",
  "lists.back": "All lists",
  "lists.count": "{count} products",
  "lists.list_empty_title": "This list is empty",
  "lists.list_empty_text": "Add products to this list in the Jumbo app.",
  "error.title": "Something went wrong",
  "error.retry": "Try again",
  "error.dismiss": "Dismiss",
  "error.not_set_up_title": "Jumbo is not set up",
  "error.not_set_up": "Add the Jumbo integration in Settings > Devices & services first.",
  "error.not_loaded_title": "Jumbo is not loaded",
  "error.not_loaded":
    "The Jumbo integration is not loaded. Check it in Settings > Devices & services.",
  "error.multiple_entries_title": "Choose an account",
  "error.multiple_entries": "There is more than one Jumbo account. Pick one in the card settings.",
  "error.not_found":
    "The Jumbo account of this card no longer exists. Pick one in the card settings.",
  "error.auth_failed": "Jumbo needs you to log in again. Open the integration to reauthenticate.",
  "error.unavailable": "Jumbo cannot be reached right now.",
  "error.invalid": "Jumbo refused the request.",
  "error.unknown": "An unexpected error occurred.",
  "error.change_failed": "The basket could not be changed.",
  "editor.entry": "Jumbo account",
  "editor.entry_helper": "Leave empty to use the only Jumbo account.",
};

export type TranslationKey = keyof typeof en;

const nl: Record<TranslationKey, string> = {
  "card.name": "Jumbo",
  "card.description": "Zoek producten en beheer je Jumbo-winkelmandje.",
  "tab.search": "Zoeken",
  "tab.basket": "Mandje",
  "tab.earlier": "Eerder gekocht",
  "tab.lists": "Lijstjes",
  "tab.basket_count": "{count} in mandje",
  "search.label": "Producten zoeken",
  "search.placeholder": "Waar ben je naar op zoek?",
  "search.submit": "Zoeken",
  "search.clear": "Zoekopdracht wissen",
  "search.suggestions": "Suggesties",
  "search.start_title": "Vind je boodschappen",
  "search.start_text": "Zoek een product om het aan je mandje toe te voegen.",
  "search.empty_title": "Niets gevonden",
  "search.empty_text": 'Geen producten gevonden voor "{query}".',
  "search.results": "{count} resultaten",
  "products.load_more": "Meer laden",
  "products.loading": "Laden…",
  "products.shown": "{shown} van {total}",
  "product.add": "{title} aan mandje toevoegen",
  "product.increase": "Eén {title} erbij",
  "product.decrease": "Eén {title} minder",
  "product.remove": "{title} uit mandje verwijderen",
  "product.quantity": "Aantal {title}: {quantity}",
  "product.unavailable": "Niet beschikbaar",
  "product.promo": "Aanbieding",
  "product.unknown": "Onbekend product",
  "product.old_price": "Was {price}",
  "product.price_now": "Nu {price}",
  "basket.empty_title": "Je mandje is leeg",
  "basket.empty_text": "Voeg producten toe via Zoeken, Eerder gekocht of je lijstjes.",
  "basket.lines": "Producten in je mandje",
  "basket.item_total": "Producten",
  "basket.discount": "Korting",
  "basket.total": "Totaal",
  "basket.minimum_title": "Thuisbezorging",
  "basket.minimum_reached": "Minimaal bestelbedrag van {amount} bereikt",
  "basket.minimum_remaining": "Nog {remaining} tot het minimum van {amount}",
  "basket.updating": "Bijwerken…",
  "earlier.empty_title": "Nog niets gekocht",
  "earlier.empty_text": "Producten die je eerder kocht, verschijnen hier.",
  "lists.empty_title": "Geen lijstjes",
  "lists.empty_text": "Lijstjes die je in de Jumbo-app maakt, verschijnen hier.",
  "lists.back": "Alle lijstjes",
  "lists.count": "{count} producten",
  "lists.list_empty_title": "Dit lijstje is leeg",
  "lists.list_empty_text": "Voeg in de Jumbo-app producten toe aan dit lijstje.",
  "error.title": "Er ging iets mis",
  "error.retry": "Opnieuw proberen",
  "error.dismiss": "Sluiten",
  "error.not_set_up_title": "Jumbo is niet ingesteld",
  "error.not_set_up": "Voeg eerst de Jumbo-integratie toe via Instellingen > Apparaten & diensten.",
  "error.not_loaded_title": "Jumbo is niet geladen",
  "error.not_loaded":
    "De Jumbo-integratie is niet geladen. Controleer deze via Instellingen > Apparaten & diensten.",
  "error.multiple_entries_title": "Kies een account",
  "error.multiple_entries":
    "Er is meer dan één Jumbo-account. Kies er een in de instellingen van de kaart.",
  "error.not_found":
    "Het Jumbo-account van deze kaart bestaat niet meer. Kies er een in de instellingen van de kaart.",
  "error.auth_failed": "Je moet opnieuw inloggen bij Jumbo. Open de integratie om dat te doen.",
  "error.unavailable": "Jumbo is nu niet bereikbaar.",
  "error.invalid": "Jumbo heeft het verzoek geweigerd.",
  "error.unknown": "Er is een onverwachte fout opgetreden.",
  "error.change_failed": "Het mandje kon niet worden aangepast.",
  "editor.entry": "Jumbo-account",
  "editor.entry_helper": "Laat leeg om het enige Jumbo-account te gebruiken.",
};

const LANGUAGES: Record<string, Record<TranslationKey, string>> = { en, nl };

export type Localize = (key: TranslationKey, values?: Record<string, string | number>) => string;

export function hassLanguage(hass: HomeAssistant | undefined): string {
  return hass?.locale?.language ?? hass?.language ?? "en";
}

export function createLocalize(language: string): Localize {
  const base = language.toLowerCase().split(/[-_]/)[0] ?? "en";
  const strings = LANGUAGES[base] ?? en;
  return (key, values) => {
    const text = strings[key];
    if (!values) {
      return text;
    }
    return text.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in values ? String(values[name]) : match,
    );
  };
}

export const translations = { en, nl };
