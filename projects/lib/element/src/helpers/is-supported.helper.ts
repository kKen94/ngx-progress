/**
 * Tells whether a property of CSS takes a value.
 *
 * @param property - The name of the property.
 * @param value - The value.
 * @returns True when the property takes the value, and where nothing can tell: some test runners, such as Jest, give a
 *   page without `CSS` to the tests of an application.
 */
export function isSupported(property: string, value: string): boolean {
  return typeof CSS === 'undefined' || CSS.supports(property, value);
}
