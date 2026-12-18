import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import { type JumboApi, type JumboError, toJumboError } from "../data/api";
import { defineElement } from "../define";
import { icon } from "../icons";
import { sharedStyles } from "../styles";
import type { TodoItem, UnsubscribeFunc } from "../types";
import { errorText, type I18n } from "./state";

/**
 * The in-store shopping list, read and changed through its to-do entity, so
 * the panel uses the same actions as the to-do list dashboard.
 */
@defineElement("jumbo-shopping-list-view")
export class JumboShoppingListView extends LitElement {
  @property({ attribute: false }) api!: JumboApi;

  @property({ attribute: false }) i18n!: I18n;

  /** The subscription starts the first time the view is shown. */
  @property({ type: Boolean }) active = false;

  @state() private entityId: string | undefined;

  @state() private items: TodoItem[] | undefined;

  @state() private error: string | undefined;

  @state() private draft = "";

  private unsubscribe: UnsubscribeFunc | undefined;

  private subscribed = false;

  private token = 0;

  connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.requestUpdate();
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stop();
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("api") && changed.get("api") !== undefined) {
      this.stop();
      this.items = undefined;
    }
    if (this.active && this.isConnected && !this.subscribed) {
      void this.subscribe();
    }
  }

  protected render(): TemplateResult {
    const { localize } = this.i18n;
    return html`<section aria-labelledby="shopping-title">
      <h2 id="shopping-title">${icon("shopping_list")} ${localize("shopping.title")}</h2>
      ${
        this.entityId === undefined && this.subscribed && !this.error
          ? html`<p class="note">${localize("shopping.unavailable")}</p>`
          : this.renderList()
      }
    </section>`;
  }

  private renderList(): TemplateResult {
    const { localize } = this.i18n;
    const items = this.items;
    return html`<form class="add" @submit=${this.onAdd}>
        <input
          type="text"
          aria-label=${localize("shopping.add_label")}
          placeholder=${localize("shopping.add_placeholder")}
          .value=${this.draft}
          ?disabled=${!this.entityId}
          @input=${(event: Event) => {
            this.draft = (event.target as HTMLInputElement).value;
          }}
        />
        <button type="submit" class="button" ?disabled=${!this.entityId || !this.draft.trim()}>
          ${localize("shopping.add")}
        </button>
      </form>
      ${
        this.error
          ? html`<p class="feedback error" role="alert">
              ${icon("alert")}<span>${this.error}</span>
            </p>`
          : nothing
      }
      ${
        items === undefined
          ? html`<div class="skeleton row" aria-hidden="true"></div>`
          : items.length === 0
            ? html`<p class="note">${localize("shopping.empty")}</p>`
            : this.renderGroups(items)
      }`;
  }

  /** Group the items by department, the way Jumbo sorts them; free text items have none. */
  private renderGroups(items: TodoItem[]): TemplateResult {
    const groups = groupByDepartment(items);
    if (groups.length === 1 && groups[0]?.department === null) {
      return this.renderItems(items);
    }
    const { localize } = this.i18n;
    return html`${groups.map(
      ({ department, items: grouped }) =>
        html`<h3 class="department">${department ?? localize("shopping.other")}</h3>
          ${this.renderItems(grouped, department ?? localize("shopping.other"))}`,
    )}`;
  }

  private renderItems(items: TodoItem[], label?: string): TemplateResult {
    return html`<ul class="items" aria-label=${label ?? nothing}>
      ${repeat(
        items,
        (item) => item.uid,
        (item) => this.renderItem(item),
      )}
    </ul>`;
  }

  private renderItem(item: TodoItem): TemplateResult {
    const { localize } = this.i18n;
    const done = item.status === "completed";
    return html`<li class=${done ? "done" : ""}>
      <button
        type="button"
        class="check"
        role="checkbox"
        aria-checked=${done ? "true" : "false"}
        @click=${() => void this.change(() => this.api.setTodoItemDone(this.entity, item.uid, !done))}
      >
        ${icon(done ? "checkbox_marked" : "checkbox")}
        <span class="summary">${item.summary}</span>
      </button>
      <button
        type="button"
        class="remove"
        aria-label=${localize("shopping.remove", { item: item.summary })}
        title=${localize("shopping.remove", { item: item.summary })}
        @click=${() => void this.change(() => this.api.removeTodoItem(this.entity, item.uid))}
      >
        ${icon("remove")}
      </button>
    </li>`;
  }

  private get entity(): string {
    return this.entityId ?? "";
  }

  private async onAdd(event: Event): Promise<void> {
    event.preventDefault();
    const text = this.draft.trim();
    if (!text || !this.entityId) {
      return;
    }
    if (await this.change(() => this.api.addTodoItem(this.entity, text))) {
      this.draft = "";
    }
  }

  /** Run a change; the subscription brings the new items. */
  private async change(action: () => Promise<void>): Promise<boolean> {
    this.error = undefined;
    try {
      await action();
      return true;
    } catch (err) {
      const error: JumboError = toJumboError(err);
      const { localize } = this.i18n;
      this.error =
        error.kind === "unknown" ? localize("shopping.change_failed") : errorText(localize, error);
      return false;
    }
  }

  private async subscribe(): Promise<void> {
    const token = ++this.token;
    this.subscribed = true;
    this.error = undefined;
    this.entityId = this.api.shoppingListEntityId();
    if (this.entityId === undefined) {
      return;
    }
    try {
      const unsubscribe = await this.api.subscribeTodoItems(this.entityId, (items) => {
        if (token === this.token) {
          this.items = items;
        }
      });
      if (token === this.token) {
        this.unsubscribe = unsubscribe;
      } else {
        void unsubscribe();
      }
    } catch (err) {
      if (token === this.token) {
        this.error = errorText(this.i18n.localize, toJumboError(err));
      }
    }
  }

  private stop(): void {
    this.token++;
    this.subscribed = false;
    const unsubscribe = this.unsubscribe;
    this.unsubscribe = undefined;
    if (unsubscribe) {
      // The subscription may already be gone with the connection.
      new Promise((resolve) => {
        resolve(unsubscribe());
      }).catch(() => undefined);
    }
  }

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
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

      .add {
        display: flex;
        gap: 8px;
        margin-bottom: 8px;
      }

      input {
        flex: 1;
        min-width: 0;
        height: 40px;
        padding: 0 14px;
        border-radius: 20px;
        border: 1px solid var(--_divider);
        background: transparent;
        color: var(--primary-text-color);
        font: inherit;
      }

      input:focus-visible {
        outline: 2px solid var(--_accent);
        outline-offset: 0;
      }

      .department {
        margin: 16px 0 0;
        padding-bottom: 4px;
        font-size: 0.8rem;
        font-weight: 500;
        letter-spacing: 0.02em;
        text-transform: uppercase;
        color: var(--_accent);
        border-bottom: 1px solid var(--_divider);
      }

      .items {
        margin: 0;
        padding: 0;
        list-style: none;
      }

      li {
        display: flex;
        align-items: center;
        gap: 4px;
        border-bottom: 1px solid var(--_divider);
      }

      li:last-child {
        border-bottom: 0;
      }

      .check {
        display: flex;
        flex: 1;
        min-width: 0;
        align-items: center;
        gap: 12px;
        min-height: 48px;
        text-align: start;
        color: var(--primary-text-color);
      }

      .check .icon {
        color: var(--_accent);
      }

      .summary {
        overflow-wrap: anywhere;
      }

      .done .summary {
        color: var(--_muted);
        text-decoration: line-through;
      }

      .remove {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        color: var(--_muted);
        flex: none;
      }

      .remove:hover {
        color: var(--_error);
        background: color-mix(in srgb, var(--_error) 10%, transparent);
      }

      .note {
        margin: 8px 0;
        color: var(--_muted);
      }

      .skeleton.row {
        height: 48px;
      }

      .feedback {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 8px;
        color: var(--_error);
      }

      .feedback .icon {
        width: 20px;
        height: 20px;
      }
    `,
  ];
}

export interface DepartmentGroup {
  department: string | null;
  items: TodoItem[];
}

/** Group items by department in the order they come, items without one last. */
export function groupByDepartment(items: TodoItem[]): DepartmentGroup[] {
  const groups = new Map<string | null, TodoItem[]>();
  for (const item of items) {
    const department = item.description?.trim() || null;
    const group = groups.get(department);
    if (group) {
      group.push(item);
    } else {
      groups.set(department, [item]);
    }
  }
  const withDepartment = [...groups].filter(([department]) => department !== null);
  const without = groups.get(null);
  return [
    ...withDepartment.map(([department, grouped]) => ({ department, items: grouped })),
    ...(without ? [{ department: null, items: without }] : []),
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-shopping-list-view": JumboShoppingListView;
  }
}
