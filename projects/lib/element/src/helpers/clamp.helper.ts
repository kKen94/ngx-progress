/**
 * Brings a number back into a range.
 *
 * @param value - The number. NaN, such as the 0 / 0 of an empty download, counts as the start of the range.
 * @param min - The start of the range.
 * @param max - The end of the range.
 * @returns The number, or the end of the range it is beyond.
 */
export function clamp(value: number, min: number, max: number): number {
  return Number.isNaN(value) ? min : Math.min(Math.max(value, min), max);
}
