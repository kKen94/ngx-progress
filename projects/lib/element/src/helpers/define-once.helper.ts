/**
 * Defines a tag, unless the page has it already: a second copy of this library, such as the one of another micro
 * frontend, would throw. A server, which has no tags to define, does nothing.
 *
 * @param tag - The tag.
 * @param element - The class of its elements.
 */
export function defineOnce(tag: string, element: CustomElementConstructor): void {
  if (typeof customElements !== 'undefined' && customElements.get(tag) === undefined) {
    customElements.define(tag, element);
  }
}
