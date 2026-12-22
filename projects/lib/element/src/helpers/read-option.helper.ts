import { DEFAULT_OPTIONS, OPTION_ATTRIBUTES, SPINNER_SPEEDS } from '../constants';
import type { CssLength, NgxProgressOptions, OptionOf, SpinnerSpeed } from '../models';
import { clamp } from './clamp.helper';
import { isSupported } from './is-supported.helper';

// These read the options from the attributes of the element, as browsers read theirs: a missing attribute, and a text that
// is no value of the option, count as the default; a number out of range counts as the end of the range it is beyond.

/**
 * Reads an option that is true or false. An attribute without a value is true, as everywhere in HTML.
 *
 * @param element - The element.
 * @param option - The name of the option.
 * @returns The value of the option.
 */
export function readFlag(element: Element, option: OptionOf<boolean>): boolean {
  const text = textOf(element, option);
  return text === undefined ? DEFAULT_OPTIONS[option] : text !== 'false';
}

/**
 * Reads an option that is a number.
 *
 * @param element - The element.
 * @param option - The name of the option.
 * @param min - The start of its range.
 * @param max - The end of its range.
 * @returns The value of the option.
 */
export function readNumber(element: Element, option: OptionOf<number>, min: number, max: number): number {
  const text = textOf(element, option);
  // Number('') is 0, but an empty attribute sets nothing.
  const value = text ? Number(text) : Number.NaN;
  return Number.isNaN(value) ? DEFAULT_OPTIONS[option] : clamp(value, min, max);
}

/**
 * Reads the speed of the spinner.
 *
 * @param element - The element.
 * @returns The speed nearest to the one that the attribute has.
 */
export function readSpeed(element: Element): SpinnerSpeed {
  const wanted = readNumber(element, 'spinnerSpeed', 1, SPINNER_SPEEDS.length);
  return SPINNER_SPEEDS.reduce((nearest, speed) =>
    Math.abs(speed - wanted) < Math.abs(nearest - wanted) ? speed : nearest,
  );
}

/**
 * Reads the color of the bar.
 *
 * @param element - The element.
 * @returns The color, as it is written.
 */
export function readColor(element: Element): string {
  const text = textOf(element, 'color');
  // As one of the four colors of a border, where the keywords that every property takes, such as `inherit`, are refused:
  // here they would stand for no color at all.
  return text && isSupported('border-color', `${text} red red red`) ? text : DEFAULT_OPTIONS.color;
}

/**
 * Reads an option that is a length.
 *
 * @param element - The element.
 * @param option - The name of the option.
 * @returns The length, as it is written.
 */
export function readLength(element: Element, option: OptionOf<CssLength>): CssLength {
  const text = textOf(element, option);
  return text && isLength(text) ? text : DEFAULT_OPTIONS[option];
}

/**
 * Reads the name of the progress for screen readers.
 *
 * @param element - The element.
 * @returns The name, never empty: the progress would have none.
 */
export function readLabel(element: Element): string {
  const text = textOf(element, 'label');
  return text === undefined || text === '' ? DEFAULT_OPTIONS.label : text;
}

function textOf(element: Element, option: keyof NgxProgressOptions): string | undefined {
  return element.getAttribute(OPTION_ATTRIBUTES[option])?.trim();
}

function isLength(text: string): text is CssLength {
  // As one of the two lengths of a table's spacing, where those keywords, percentages and negative lengths are refused.
  return isSupported('border-spacing', `${text} 0`);
}
