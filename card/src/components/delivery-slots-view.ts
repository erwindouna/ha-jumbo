import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { type JumboApi, type JumboError, toJumboError } from "../data/api";
import { defineElement } from "../define";
import { formatDay, formatEuros, formatSlot, formatTime, parseTime } from "../format";
import { icon } from "../icons";
import { sharedStyles } from "../styles";
import type { DeliverySlot, DeliverySlots } from "../types";
import { errorText, type I18n } from "./state";

interface Day {
  key: string;
  date: Date;
  slots: DeliverySlot[];
}

/** Group slots by the local day they start on, in the order they come. */
export function slotsByDay(slots: DeliverySlot[]): Day[] {
  const days = new Map<string, Day>();
  for (const slot of slots) {
    const start = parseTime(slot.start);
    if (!start) {
      continue;
    }
    const key = `${start.getFullYear()}-${start.getMonth()}-${start.getDate()}`;
    const day = days.get(key);
    if (day) {
      day.slots.push(slot);
    } else {
      days.set(key, { key, date: start, slots: [slot] });
    }
  }
  return [...days.values()];
}

/**
 * The delivery slots of the coming days, shown when the delivery slot sensors are on
 * in the options of the integration.
 */
@defineElement("jumbo-delivery-slots-view")
export class JumboDeliverySlotsView extends LitElement {
  @property({ attribute: false }) api!: JumboApi;

  @property({ attribute: false }) i18n!: I18n;

  /** The slots are read again each time the view is shown. */
  @property({ type: Boolean }) active = false;

  @state() private slots: DeliverySlots | undefined;

  @state() private error: JumboError | undefined;

  private token = 0;

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("api") && changed.get("api") !== undefined) {
      this.token++;
      this.slots = undefined;
      this.error = undefined;
    }
    if (this.active && (changed.has("active") || changed.has("api")) && this.enabled) {
      void this.load();
    }
  }

  private get enabled(): boolean {
    return this.api.hasDeliverySlots();
  }

  protected render(): TemplateResult | typeof nothing {
    if (!this.enabled) {
      return nothing;
    }
    const { localize } = this.i18n;
    return html`<section aria-labelledby="slots-title">
      <h2 id="slots-title">${icon("truck")} ${localize("slots.title")}</h2>
      ${this.renderBody()}
    </section>`;
  }

  private renderBody(): TemplateResult {
    const { localize } = this.i18n;
    if (this.error) {
      return html`<p class="note error" role="alert">
        ${icon("alert")}<span>${errorText(localize, this.error)}</span>
      </p>`;
    }
    const slots = this.slots;
    if (!slots) {
      return html`<div class="skeleton slots-skeleton" aria-hidden="true"></div>`;
    }
    if (slots.slots.length === 0) {
      return html`<p class="note">${localize("slots.empty")}</p>`;
    }
    return html`<div class="highlights">
        ${this.renderHighlight("slots.next", slots.next_available)}
        ${this.renderHighlight("slots.cheapest", slots.cheapest)}
      </div>
      ${slotsByDay(slots.slots).map((day) => this.renderDay(day, slots))}`;
  }

  private renderHighlight(
    label: "slots.next" | "slots.cheapest",
    slot: DeliverySlot | null,
  ): TemplateResult {
    const { localize, language } = this.i18n;
    const start = parseTime(slot?.start);
    return html`<div class="highlight">
      <span class="label">${localize(label)}</span>
      ${
        slot && start
          ? html`<span class="value">${formatSlot(start, parseTime(slot.end), language)}</span>
              ${this.renderPrice(slot)}`
          : html`<span class="value">${localize("slots.none")}</span>`
      }
    </div>`;
  }

  private renderDay(day: Day, slots: DeliverySlots): TemplateResult {
    const { language } = this.i18n;
    return html`<div class="day">
      <h3>${formatDay(day.date, language)}</h3>
      <ul class="slot-list">
        ${day.slots.map((slot) => this.renderSlot(slot, slots))}
      </ul>
    </div>`;
  }

  private renderSlot(slot: DeliverySlot, slots: DeliverySlots): TemplateResult {
    const { localize, language } = this.i18n;
    const start = parseTime(slot.start);
    const end = parseTime(slot.end);
    const cutoff = parseTime(slot.cutoff);
    const open = slot.available && (!cutoff || cutoff.getTime() > Date.now());
    const cheapest = slots.cheapest?.start === slot.start;
    const time = start
      ? `${formatTime(start, language)}${end ? `–${formatTime(end, language)}` : ""}`
      : "";
    return html`<li class="slot ${open ? "" : "full"} ${cheapest ? "cheapest" : ""}">
      <span class="time">${time}</span>
      ${open ? this.renderPrice(slot) : html`<span class="price">${localize("slots.full")}</span>`}
    </li>`;
  }

  private renderPrice(slot: DeliverySlot): TemplateResult | typeof nothing {
    const { localize, language } = this.i18n;
    if (slot.price === null) {
      return nothing;
    }
    return html`<span class="price"
      >${slot.price === 0 ? localize("slots.free") : formatEuros(slot.price, language)}</span
    >`;
  }

  private async load(): Promise<void> {
    const token = ++this.token;
    try {
      const slots = await this.api.deliverySlots();
      if (token === this.token) {
        this.slots = slots;
        this.error = undefined;
      }
    } catch (err) {
      if (token === this.token) {
        this.error = toJumboError(err);
      }
    }
  }

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }

      section {
        margin-top: 24px;
      }

      h2 {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 12px;
        font-size: 1.05rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      h2 .icon {
        color: var(--_accent);
      }

      .highlights {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 8px;
        margin-bottom: 12px;
      }

      .highlight {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 10px 12px;
        border-radius: 12px;
        background: color-mix(in srgb, var(--_accent) 10%, transparent);
      }

      .highlight .label {
        font-size: 0.8rem;
        color: var(--_muted);
      }

      .highlight .value {
        font-weight: 500;
      }

      .day h3 {
        margin: 12px 0 6px;
        font-size: 0.9rem;
        font-weight: 500;
      }

      .slot-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .slot {
        display: inline-flex;
        flex-direction: column;
        min-width: 96px;
        padding: 6px 10px;
        border-radius: 10px;
        border: 1px solid var(--_divider);
        font-size: 0.85rem;
        font-variant-numeric: tabular-nums;
      }

      .slot .price {
        color: var(--_muted);
      }

      .slot.cheapest {
        border-color: var(--_accent);
      }

      .slot.cheapest .price {
        color: var(--_accent);
        font-weight: 500;
      }

      .slot.full {
        color: var(--_muted);
        opacity: 0.6;
      }

      .note {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 8px 0;
        color: var(--_muted);
      }

      .note.error {
        color: var(--_error);
      }

      .note .icon {
        width: 20px;
        height: 20px;
      }

      .skeleton.slots-skeleton {
        height: 96px;
        border-radius: 12px;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-delivery-slots-view": JumboDeliverySlotsView;
  }
}
