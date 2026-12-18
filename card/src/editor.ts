import { css, html, LitElement, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { defineElement } from "./define";
import { DOMAIN } from "./data/api";
import { createLocalize, hassLanguage } from "./i18n";
import type { HomeAssistant, JumboCardConfig } from "./types";

@defineElement("jumbo-card-editor")
export class JumboCardEditor extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;

  @state() private config?: JumboCardConfig;

  setConfig(config: JumboCardConfig): void {
    this.config = config;
  }

  protected render(): TemplateResult {
    if (!this.hass || !this.config) {
      return html``;
    }
    const localize = createLocalize(hassLanguage(this.hass));
    return html`<ha-selector
      .hass=${this.hass}
      .selector=${{ config_entry: { integration: DOMAIN } }}
      .value=${this.config.entry_id}
      .label=${localize("editor.entry")}
      .helper=${localize("editor.entry_helper")}
      .required=${false}
      @value-changed=${this.onValueChanged}
    ></ha-selector>`;
  }

  private onValueChanged(event: CustomEvent<{ value?: string | null }>): void {
    event.stopPropagation();
    if (!this.config) {
      return;
    }
    const config: JumboCardConfig = { ...this.config };
    delete config.entry_id;
    if (event.detail.value) {
      config.entry_id = event.detail.value;
    }
    this.dispatchEvent(
      new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }),
    );
  }

  static styles = css`
    ha-selector {
      display: block;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-card-editor": JumboCardEditor;
  }
}
