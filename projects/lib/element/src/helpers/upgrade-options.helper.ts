import { OPTION_ATTRIBUTES } from '../constants';

/**
 * Takes over the options that a page set on the element before its tag was defined, such as a framework that renders
 * before this module loads. They are plain properties of the object, and hide the accessors of its class: each one is
 * removed and set again, this time through its accessor.
 *
 * @param element - The element.
 */
export function upgradeOptions(element: Element): void {
  for (const option of Object.keys(OPTION_ATTRIBUTES)) {
    if (Object.hasOwn(element, option)) {
      const value: unknown = Reflect.get(element, option);
      Reflect.deleteProperty(element, option);
      Reflect.set(element, option, value);
    }
  }
}
