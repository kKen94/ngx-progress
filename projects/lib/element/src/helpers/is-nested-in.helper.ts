/**
 * Tells whether an area of the page lies inside another one, each given by an element that covers its parent.
 *
 * @param inner - The element that covers the area that may lie inside.
 * @param outer - The element that covers the area around it.
 * @returns True when the areas are one inside the other, false when they are apart or the same.
 */
export function isNestedIn(inner: Element, outer: Element): boolean {
  const area = inner.parentElement;
  // `contains` is true for an area and itself, and false for an element without a parent.
  return area !== outer.parentElement && outer.parentElement?.contains(area) === true;
}
