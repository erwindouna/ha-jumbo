/**
 * Define a custom element unless it exists already.
 *
 * The card and the panel bundle share their elements; whichever loads first defines them.
 */
export const defineElement =
  (name: string) =>
  (element: CustomElementConstructor): void => {
    if (!customElements.get(name)) {
      customElements.define(name, element);
    }
  };
