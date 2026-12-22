import { OPTION_ATTRIBUTES } from '../constants';
import type { NgxProgressOptions } from '../models';

/**
 * Writes an option to its attribute, where the element keeps it.
 *
 * @param element - The element.
 * @param option - The name of the option.
 * @param value - The value. Null and undefined, which frameworks pass for a value that is not there, bring the default
 *   back.
 */
export function writeOption<Option extends keyof NgxProgressOptions>(
  element: Element,
  option: Option,
  value: NgxProgressOptions[Option] | null | undefined,
): void {
  const attribute = OPTION_ATTRIBUTES[option];
  if (value === null || value === undefined) {
    element.removeAttribute(attribute);
    return;
  }
  element.setAttribute(attribute, String(value));
}
