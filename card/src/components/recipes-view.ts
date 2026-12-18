import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import { type JumboApi, type JumboError, PAGE_SIZE, toJumboError } from "../data/api";
import { defineElement } from "../define";
import { formatQuantity } from "../format";
import { icon } from "../icons";
import { sharedStyles } from "../styles";
import type { AddRecipeResult, Recipe, RecipeIngredient, RecipeSummary } from "../types";
import { openProduct } from "./open-product";
import { renderPrice } from "./price";
import "./product-image";
import { errorText, type I18n, renderError, renderState } from "./state";

export const DEFAULT_PORTIONS = 4;
export const MIN_PORTIONS = 1;
export const MAX_PORTIONS = 20;

interface Results {
  query: string;
  recipes: RecipeSummary[];
  total: number;
  loading: boolean;
  error: JumboError | undefined;
}

/** Search the recipes of Jumbo and put the ingredients of one in the basket. */
@defineElement("jumbo-recipes-view")
export class JumboRecipesView extends LitElement {
  @property({ attribute: false }) api!: JumboApi;

  @property({ attribute: false }) quantities: ReadonlyMap<string, number> = new Map();

  @property({ attribute: false }) i18n!: I18n;

  @state() private query = "";

  @state() private results: Results | undefined;

  @state() private selected: RecipeSummary | undefined;

  @state() private recipe: Recipe | undefined;

  @state() private recipeError: JumboError | undefined;

  @state() private portions = DEFAULT_PORTIONS;

  @state() private onlyMissing = true;

  @state() private adding = false;

  @state() private feedback: { error: boolean; text: string } | undefined;

  private searchToken = 0;

  private recipeToken = 0;

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("api") && changed.get("api") !== undefined) {
      this.searchToken++;
      this.recipeToken++;
      this.results = undefined;
      this.selected = undefined;
      this.recipe = undefined;
    }
  }

  protected render(): TemplateResult {
    return this.selected ? this.renderRecipe(this.selected) : this.renderSearch();
  }

  private renderSearch(): TemplateResult {
    const { localize } = this.i18n;
    return html`<form role="search" @submit=${this.onSubmit}>
        <div class="field">
          ${icon("search")}
          <input
            type="search"
            enterkeyhint="search"
            autocomplete="off"
            aria-label=${localize("recipes.label")}
            placeholder=${localize("recipes.placeholder")}
            .value=${this.query}
            @input=${(event: Event) => {
              this.query = (event.target as HTMLInputElement).value;
            }}
          />
        </div>
        <button type="submit" class="button" ?disabled=${!this.query.trim()}>
          ${localize("search.submit")}
        </button>
      </form>
      ${this.renderResults()}`;
  }

  private renderResults(): TemplateResult {
    const { localize } = this.i18n;
    const results = this.results;
    if (!results) {
      return renderState({
        icon: "recipe",
        title: localize("recipes.start_title"),
        text: localize("recipes.start_text"),
      });
    }
    if (results.error && results.recipes.length === 0) {
      return renderError(localize, results.error, () => void this.search(results.query));
    }
    if (results.loading && results.recipes.length === 0) {
      return html`<div class="grid" aria-busy="true" aria-label=${localize("products.loading")}>
        ${[0, 1, 2, 3].map(() => html`<div class="skeleton recipe-skeleton"></div>`)}
      </div>`;
    }
    if (results.recipes.length === 0) {
      return renderState({
        icon: "recipe",
        title: localize("search.empty_title"),
        text: localize("recipes.empty_text", { query: results.query }),
      });
    }
    const more = results.recipes.length < results.total;
    return html`<p class="count" role="status">
        ${localize("recipes.results", { count: results.total })}
      </p>
      <ul class="grid">
        ${repeat(
          results.recipes,
          (recipe) => recipe.id,
          (recipe) => html`<li>${this.renderCard(recipe)}</li>`,
        )}
      </ul>
      ${
        more
          ? html`<div class="more">
              <button
                type="button"
                class="button"
                ?disabled=${results.loading}
                @click=${() => void this.loadMore()}
              >
                ${localize(results.loading ? "products.loading" : "products.load_more")}
              </button>
            </div>`
          : nothing
      }`;
  }

  private renderCard(recipe: RecipeSummary): TemplateResult {
    return html`<button type="button" class="recipe-card" @click=${() => this.open(recipe)}>
      <jumbo-product-image .src=${recipe.image} .alt=${""}></jumbo-product-image>
      <span class="recipe-title">${recipe.title}</span>
      <span class="meta">${this.renderMeta(recipe)}</span>
    </button>`;
  }

  private renderMeta(recipe: RecipeSummary): string {
    const { localize } = this.i18n;
    const parts: string[] = [];
    if (recipe.cooking_time) {
      parts.push(localize("recipes.minutes", { minutes: recipe.cooking_time }));
    }
    if (recipe.persons) {
      parts.push(localize("recipes.persons", { count: recipe.persons }));
    }
    return parts.join(" · ");
  }

  private renderRecipe(summary: RecipeSummary): TemplateResult {
    const { localize } = this.i18n;
    const recipe = this.recipe;
    const url = recipe?.url ?? summary.url;
    return html`<button type="button" class="back" @click=${this.close}>
        ${icon("back")} ${localize("recipes.back")}
      </button>
      <article class="recipe" aria-labelledby="recipe-title">
        <header>
          <jumbo-product-image
            class="hero"
            .src=${recipe?.image ?? summary.image}
            .alt=${""}
          ></jumbo-product-image>
          <div class="heading">
            <h2 id="recipe-title">${recipe?.title ?? summary.title}</h2>
            <p class="meta">${this.renderMeta(recipe ?? summary)}</p>
            ${recipe?.description ? html`<p class="description">${recipe.description}</p>` : nothing}
            ${
              url
                ? html`<a class="link" href=${url} target="_blank" rel="noreferrer"
                    >${icon("open_in_new")} ${localize("recipes.view_on_jumbo")}</a
                  >`
                : nothing
            }
          </div>
        </header>
        ${this.renderRecipeBody()}
      </article>`;
  }

  private renderRecipeBody(): TemplateResult {
    const { localize } = this.i18n;
    if (this.recipeError) {
      return renderError(localize, this.recipeError, () => void this.loadRecipe());
    }
    const recipe = this.recipe;
    if (!recipe) {
      return html`<div aria-busy="true" aria-label=${localize("products.loading")}>
        <div class="skeleton line-skeleton"></div>
        <div class="skeleton line-skeleton"></div>
        <div class="skeleton line-skeleton"></div>
      </div>`;
    }
    const feedback = this.feedback;
    return html`<section class="ingredients" aria-labelledby="ingredients-title">
        <div class="ingredients-header">
          <h3 id="ingredients-title">${localize("recipes.ingredients")}</h3>
          ${this.renderPortions()}
        </div>
        <ul>
          ${recipe.ingredients.map((ingredient) => this.renderIngredient(ingredient))}
        </ul>
        <div class="add-row">
          <label class="only-missing">
            <input
              type="checkbox"
              .checked=${this.onlyMissing}
              @change=${(event: Event) => {
                this.onlyMissing = (event.target as HTMLInputElement).checked;
              }}
            />
            ${localize("recipes.only_missing")}
          </label>
          <button
            type="button"
            class="button primary add"
            ?disabled=${this.adding}
            @click=${() => void this.addToBasket()}
          >
            ${icon("basket")} ${localize(this.adding ? "recipes.adding" : "recipes.add")}
          </button>
        </div>
        ${
          feedback
            ? html`<p
                class="feedback ${feedback.error ? "error" : ""}"
                role=${feedback.error ? "alert" : "status"}
              >
                ${feedback.text}
              </p>`
            : nothing
        }
      </section>
      ${
        recipe.instructions.length > 0
          ? html`<section class="instructions" aria-labelledby="instructions-title">
              <h3 id="instructions-title">${localize("recipes.instructions")}</h3>
              <ol>
                ${recipe.instructions.map((step) => html`<li>${step}</li>`)}
              </ol>
            </section>`
          : nothing
      }`;
  }

  private renderPortions(): TemplateResult {
    const { localize } = this.i18n;
    const portions = this.portions;
    return html`<div class="portions" role="group" aria-label=${localize("recipes.portions_label")}>
      <button
        type="button"
        class="step"
        aria-label=${localize("recipes.fewer")}
        ?disabled=${portions <= MIN_PORTIONS}
        @click=${() => this.setPortions(portions - 1)}
      >
        ${icon("minus")}
      </button>
      <span class="portions-value" aria-live="polite"
        >${localize("recipes.persons", { count: portions })}</span
      >
      <button
        type="button"
        class="step"
        aria-label=${localize("recipes.more")}
        ?disabled=${portions >= MAX_PORTIONS}
        @click=${() => this.setPortions(portions + 1)}
      >
        ${icon("plus")}
      </button>
    </div>`;
  }

  private renderIngredient(ingredient: RecipeIngredient): TemplateResult {
    const { i18n } = this;
    const { localize, language } = i18n;
    const product = ingredient.product;
    const inBasket = product !== null && (this.quantities.get(product.sku) ?? 0) > 0;
    return html`<li class="ingredient">
      <div class="need">
        <span class="name">${ingredient.name}</span>
        ${ingredient.amount ? html`<span class="amount">${ingredient.amount}</span>` : nothing}
      </div>
      ${
        product
          ? html`<button
              type="button"
              class="product"
              title=${localize("product.details", { title: product.title })}
              @click=${(event: Event) => openProduct(event, product.sku, product)}
            >
              <jumbo-product-image
                .src=${product.image}
                .alt=${product.title}
              ></jumbo-product-image>
              <span class="product-text">
                <span class="product-title"
                  >${formatQuantity(ingredient.quantity, language)}× ${product.title}</span
                >
                <span class="prices">${renderPrice(product, i18n)}</span>
              </span>
            </button>`
          : html`<span class="no-product">${localize("recipes.no_product")}</span>`
      }
      ${
        product?.available === false
          ? html`<span class="tag unavailable">${localize("product.unavailable")}</span>`
          : inBasket
            ? html`<span class="tag in-basket"
                >${icon("check")} ${localize("restock.in_basket")}</span
              >`
            : nothing
      }
    </li>`;
  }

  private onSubmit(event: Event): void {
    event.preventDefault();
    const query = this.query.trim();
    if (query) {
      void this.search(query);
    }
  }

  private async search(query: string): Promise<void> {
    const token = ++this.searchToken;
    this.results = { query, recipes: [], total: 0, loading: true, error: undefined };
    await this.fetchPage(token, query, []);
  }

  private async loadMore(): Promise<void> {
    const results = this.results;
    if (!results || results.loading) {
      return;
    }
    const token = this.searchToken;
    this.results = { ...results, loading: true, error: undefined };
    await this.fetchPage(token, results.query, results.recipes);
  }

  private async fetchPage(token: number, query: string, before: RecipeSummary[]): Promise<void> {
    try {
      const page = await this.api.searchRecipes(query, before.length, PAGE_SIZE);
      if (token === this.searchToken) {
        this.results = {
          query,
          recipes: [...before, ...page.recipes],
          total: page.total,
          loading: false,
          error: undefined,
        };
      }
    } catch (err) {
      if (token === this.searchToken) {
        this.results = {
          query,
          recipes: before,
          total: this.results?.total ?? 0,
          loading: false,
          error: toJumboError(err),
        };
      }
    }
  }

  private open(recipe: RecipeSummary): void {
    this.selected = recipe;
    this.recipe = undefined;
    this.feedback = undefined;
    this.portions = recipe.persons ?? DEFAULT_PORTIONS;
    void this.loadRecipe();
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLButtonElement>(".back")?.focus(),
    );
  }

  private readonly close = (): void => {
    this.recipeToken++;
    this.selected = undefined;
    this.recipe = undefined;
    this.recipeError = undefined;
  };

  private setPortions(portions: number): void {
    this.portions = Math.min(MAX_PORTIONS, Math.max(MIN_PORTIONS, portions));
    this.feedback = undefined;
    void this.loadRecipe();
  }

  /** Read the recipe for the chosen portions; Jumbo scales the product quantities. */
  private async loadRecipe(): Promise<void> {
    const selected = this.selected;
    if (!selected) {
      return;
    }
    const token = ++this.recipeToken;
    this.recipeError = undefined;
    try {
      const recipe = await this.api.recipe(selected.id, this.portions);
      if (token === this.recipeToken) {
        this.recipe = recipe;
      }
    } catch (err) {
      if (token === this.recipeToken) {
        this.recipeError = toJumboError(err);
      }
    }
  }

  private async addToBasket(): Promise<void> {
    const selected = this.selected;
    if (!selected) {
      return;
    }
    const { localize } = this.i18n;
    this.adding = true;
    this.feedback = undefined;
    try {
      const result = await this.api.addRecipeToBasket(selected.id, this.portions, this.onlyMissing);
      this.feedback = { error: false, text: recipeFeedback(localize, result) };
    } catch (err) {
      const error = toJumboError(err);
      this.feedback = {
        error: true,
        text:
          error.kind === "unknown" ? localize("recipes.add_failed") : errorText(localize, error),
      };
    } finally {
      this.adding = false;
    }
  }

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
        container-type: inline-size;
      }

      form {
        display: flex;
        gap: 8px;
        margin-bottom: 16px;
      }

      .field {
        display: flex;
        flex: 1;
        align-items: center;
        gap: 8px;
        height: 48px;
        padding: 0 14px;
        border-radius: 24px;
        border: 1px solid var(--_divider);
        background: var(--secondary-background-color, #f5f5f5);
        color: var(--_muted);
      }

      .field:focus-within {
        border-color: var(--_accent);
        box-shadow: 0 0 0 1px var(--_accent);
      }

      input[type="search"] {
        flex: 1;
        min-width: 0;
        height: 100%;
        border: 0;
        outline: 0;
        background: none;
        font: inherit;
        font-size: 1rem;
        color: var(--primary-text-color);
      }

      form .button {
        min-height: 48px;
        border-radius: 24px;
      }

      .count {
        margin: 0 0 8px;
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
        gap: 12px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .recipe-card {
        display: flex;
        flex-direction: column;
        gap: 4px;
        width: 100%;
        height: 100%;
        padding: 0 0 10px;
        overflow: hidden;
        border-radius: 12px;
        border: 1px solid var(--_divider);
        text-align: start;
      }

      .recipe-card:hover {
        border-color: var(--_accent);
      }

      .recipe-card jumbo-product-image {
        width: 100%;
        aspect-ratio: 4 / 3;
      }

      .recipe-title {
        padding: 0 10px;
        font-weight: 500;
        line-height: 1.25;
        color: var(--primary-text-color);
      }

      .meta {
        padding: 0 10px;
        font-size: 0.8rem;
        color: var(--_muted);
      }

      .skeleton.recipe-skeleton {
        height: 200px;
        border-radius: 12px;
      }

      .more {
        display: flex;
        justify-content: center;
        margin-top: 16px;
      }

      .back {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 40px;
        margin-bottom: 8px;
        color: var(--_accent);
        font-weight: 500;
      }

      .recipe header {
        display: grid;
        gap: 16px;
      }

      @container (min-width: 640px) {
        .recipe header {
          grid-template-columns: 280px minmax(0, 1fr);
          align-items: start;
        }
      }

      .hero {
        width: 100%;
        max-height: 240px;
        aspect-ratio: 4 / 3;
        border-radius: 12px;
        overflow: hidden;
      }

      .heading h2 {
        margin: 0 0 4px;
        font-size: 1.3rem;
        font-weight: 500;
      }

      .heading .meta,
      .heading .description {
        padding: 0;
        margin: 0 0 8px;
      }

      .description {
        line-height: 1.4;
      }

      .link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--_accent);
        text-decoration: none;
        font-weight: 500;
      }

      .link .icon {
        width: 18px;
        height: 18px;
      }

      .ingredients-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        margin: 20px 0 4px;
      }

      h3 {
        margin: 0;
        font-size: 1.05rem;
        font-weight: 500;
      }

      .instructions h3 {
        margin: 20px 0 8px;
      }

      .portions {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        border-radius: 20px;
        border: 1px solid var(--_divider);
      }

      .step {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        color: var(--_accent);
      }

      .step:disabled {
        color: var(--_muted);
      }

      .step .icon {
        width: 20px;
        height: 20px;
      }

      .portions-value {
        min-width: 6em;
        text-align: center;
        font-variant-numeric: tabular-nums;
      }

      .ingredients ul {
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .ingredient {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) 9em;
        align-items: center;
        gap: 12px;
        padding: 8px 0;
        border-bottom: 1px solid var(--_divider);
      }

      @container (max-width: 520px) {
        .ingredient {
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 4px 12px;
        }

        .ingredient .product,
        .ingredient .no-product {
          grid-column: 1 / -1;
          grid-row: 2;
        }
      }

      .need {
        display: flex;
        flex-direction: column;
      }

      .name {
        font-weight: 500;
      }

      .amount,
      .no-product {
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .product {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
        text-align: start;
      }

      .product jumbo-product-image {
        width: 40px;
        height: 40px;
        flex: none;
      }

      .product-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }

      .product-title {
        overflow-wrap: anywhere;
      }

      .product:hover .product-title {
        text-decoration: underline;
      }

      .prices {
        display: flex;
        align-items: baseline;
        gap: 0 8px;
        font-size: 0.85rem;
      }

      .price {
        font-weight: 700;
      }

      .price.promo {
        padding: 0 6px;
        border-radius: 6px;
        background: var(--_promo);
        color: var(--_on-promo);
      }

      .old-price {
        color: var(--_muted);
      }

      .tag {
        display: inline-flex;
        justify-self: end;
        align-items: center;
        gap: 4px;
        font-size: 0.8rem;
        white-space: nowrap;
      }

      .tag .icon {
        width: 16px;
        height: 16px;
      }

      .tag.in-basket {
        color: var(--_success);
      }

      .tag.unavailable {
        color: var(--_error);
      }

      .add-row {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 8px 16px;
        margin-top: 12px;
      }

      .only-missing {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
      }

      .only-missing input {
        width: 18px;
        height: 18px;
        accent-color: var(--_accent);
      }

      .button.primary {
        background: var(--_accent);
        color: var(--_on-accent);
        border-color: var(--_accent);
      }

      .button.primary:hover:not(:disabled) {
        background: color-mix(in srgb, var(--_accent) 85%, black);
      }

      .button.primary:disabled {
        opacity: 0.6;
      }

      .button .icon {
        width: 18px;
        height: 18px;
      }

      .feedback {
        margin: 8px 0 0;
        text-align: end;
        font-size: 0.9rem;
        color: var(--_muted);
      }

      .feedback.error {
        color: var(--_error);
      }

      .instructions ol {
        margin: 0;
        padding-inline-start: 1.4em;
        line-height: 1.5;
      }

      .instructions li {
        margin-bottom: 8px;
      }

      .skeleton.line-skeleton {
        height: 48px;
        margin-top: 12px;
      }
    `,
  ];
}

/** "Added 6 products to your basket. 2 were already in it. 1 is unavailable." */
export function recipeFeedback(localize: I18n["localize"], result: AddRecipeResult): string {
  const count = result.added.reduce((sum, line) => sum + line.quantity, 0);
  const parts = [localize("recipes.added", { count })];
  if (result.skipped.length > 0) {
    parts.push(localize("recipes.skipped", { count: result.skipped.length }));
  }
  if (result.unavailable.length > 0) {
    parts.push(localize("recipes.unavailable", { count: result.unavailable.length }));
  }
  return parts.join(" ");
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-recipes-view": JumboRecipesView;
  }
}
