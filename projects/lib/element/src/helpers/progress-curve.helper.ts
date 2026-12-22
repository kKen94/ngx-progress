import { RIGHT_ANGLE } from '../constants';
import { clamp } from './clamp.helper';

/**
 * Reads the curve that the bar moves on by itself. Nobody knows how long the tasks take: the bar moves fast at the
 * beginning and slower and slower later on, so that it always has room to go on.
 *
 * @param position - How far along the curve the bar is, from 0 to infinity.
 * @returns How far the bar is, from 0 to 100, to the third decimal.
 */
export function valueAt(position: number): number {
  return Math.round((Math.atan(position) / RIGHT_ANGLE) * 100_000) / 1000;
}

/**
 * Finds a value on the curve, so that a bar which was moved goes on from there. The inverse of `valueAt`.
 *
 * @param value - How far the bar is, from 0 to 100.
 * @returns How far along the curve that is.
 */
export function positionOf(value: number): number {
  return Math.tan((clamp(value, 0, 100) / 100) * RIGHT_ANGLE);
}
