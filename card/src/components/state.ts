import { html, nothing, type TemplateResult } from "lit";
import type { JumboError } from "../data/api";
import type { Localize, TranslationKey } from "../i18n";
import { icon, type IconName } from "../icons";

export interface I18n {
  localize: Localize;
  language: string;
}

export interface StateOptions {
  icon: IconName;
  title: string;
  text: string;
  error?: boolean;
  action?: { label: string; handler: () => void };
}

export function renderState(options: StateOptions): TemplateResult {
  return html`<div
    class="state ${options.error ? "error" : ""}"
    role=${options.error ? "alert" : "status"}
  >
    ${icon(options.icon)}
    <h3>${options.title}</h3>
    <p>${options.text}</p>
    ${
      options.action
        ? html`<button class="button" type="button" @click=${options.action.handler}>
            ${options.action.label}
          </button>`
        : nothing
    }
  </div>`;
}

const TITLES: Partial<Record<JumboError["kind"], TranslationKey>> = {
  not_set_up: "error.not_set_up_title",
  not_loaded: "error.not_loaded_title",
  multiple_entries: "error.multiple_entries_title",
};

export function errorTitle(localize: Localize, error: JumboError): string {
  return localize(TITLES[error.kind] ?? "error.title");
}

export function errorText(localize: Localize, error: JumboError): string {
  if (error.kind === "action_failed" && error.detail) {
    return error.detail;
  }
  const text = localize(`error.${error.kind}`);
  return error.kind === "invalid" && error.detail ? `${text} ${error.detail}` : text;
}

export function renderError(
  localize: Localize,
  error: JumboError,
  retry?: () => void,
): TemplateResult {
  return renderState({
    icon: "alert",
    title: errorTitle(localize, error),
    text: errorText(localize, error),
    error: true,
    ...(retry ? { action: { label: localize("error.retry"), handler: retry } } : {}),
  });
}
