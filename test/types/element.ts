// The types of the web component, as a page written in TypeScript uses them, with any framework or none. CI compiles this
// file with TypeScript 4.5 too, the oldest version that the README names: keep to its syntax.
import {
  type CssLength,
  type NgxProgressAttributes,
  type NgxProgressElement,
  type NgxProgressOptions,
  type ProgressController,
  type ProgressState,
  type SpinnerSpeed,
  progress,
} from '@kken94/ngx-progress/element';

import type { Equal } from './equal';

// The tag has the type of its element wherever the DOM takes a tag.
export const found = document.querySelector('ngx-progress');
export const made = document.createElement('ngx-progress');
export const closest = document.body.closest('ngx-progress');
export const every = document.querySelectorAll('ngx-progress');
export const isFound: Equal<typeof found, NgxProgressElement | null> = true;
export const isMade: Equal<typeof made, NgxProgressElement> = true;
export const isClosest: Equal<typeof closest, NgxProgressElement | null> = true;
export const isEvery: Equal<typeof every, NodeListOf<NgxProgressElement>> = true;
export const isHtmlElement: NgxProgressElement extends HTMLElement ? true : false = true;

// Each option reads as its own type: a missing or a wrong attribute reads as the default, never as null.
export const readsOptions: Equal<Pick<NgxProgressElement, keyof NgxProgressOptions>, NgxProgressOptions> = true;
export const readsLength: Equal<NgxProgressElement['barHeight'], CssLength> = true;
export const readsSpeed: Equal<NgxProgressElement['spinnerSpeed'], SpinnerSpeed> = true;

// Each option takes its own type, or null and undefined for its default.
made.color = 'rebeccapurple';
made.showBar = false;
made.barHeight = '2px';
made.overlayValue = 0.5;
made.spinnerSpeed = 10;
made.label = null;
made.initialValue = undefined;
export const changes: Partial<NgxProgressOptions> = { barHeight: '0.25rem', overlay: false };
Object.assign(made, changes);
// @ts-expect-error: a length has its unit.
made.barHeight = 2;
// @ts-expect-error: a flag is a boolean: the texts are for its attribute.
made.overlay = 'false';
// @ts-expect-error: the spinner has 10 speeds.
made.spinnerSpeed = 11;
// @ts-expect-error: there is no such option.
made.heigth = '2px';

// The lengths of CSS, and the texts that are none.
export const LENGTHS: readonly CssLength[] = [
  '0',
  '1px',
  '-1px',
  '.5em',
  '0.25rem',
  '1.5Q',
  '2lh',
  '3rcap',
  '10vmin',
  '1dvh',
  '4cqi',
  'calc(1em + 2px)',
  'clamp(1px, 1vw, 4px)',
  'var(--bar-height, 2px)',
];
// @ts-expect-error: a percentage would refer to the height of the element, which has none.
export const percentage: CssLength = '50%';
// @ts-expect-error: there is no such unit.
export const unknownUnit: CssLength = '2pixels';
// @ts-expect-error: only 0 goes without a unit.
export const withoutUnit: CssLength = '2';

// The attributes, for the frameworks that write tags in JSX: each one has the name of its option in kebab case.
export const attributeNames: Equal<
  keyof NgxProgressAttributes,
  | 'color'
  | 'show-spinner'
  | 'show-bar'
  | 'indeterminate'
  | 'bar-height'
  | 'spinner-diameter'
  | 'initial-value'
  | 'overlay'
  | 'overlay-value'
  | 'spinner-speed'
  | 'label'
> = true;
export const attributes: NgxProgressAttributes = {
  'show-bar': 'false',
  overlay: '',
  'overlay-value': '0.5',
  'initial-value': 10,
  'spinner-speed': '7',
  'bar-height': '2px',
};
// @ts-expect-error: a framework removes the attribute that is false, and the option would go back to true.
export const flagAttribute: NgxProgressAttributes = { 'show-bar': false };
// @ts-expect-error: the attribute of a number holds a number.
export const numberAttribute: NgxProgressAttributes = { 'overlay-value': 'half' };
// @ts-expect-error: a speed is a speed in the attribute too.
export const speedAttribute: NgxProgressAttributes = { 'spinner-speed': '11' };
// @ts-expect-error: the name of an attribute is in kebab case.
export const attributeName: NgxProgressAttributes = { showBar: 'false' };

// The progress that the bars share.
export const isController: Equal<typeof progress, ProgressController> = true;
export const unsubscribe = progress.subscribe(({ progressCount }) => progressCount);
export const hears: Equal<Parameters<Parameters<typeof progress.subscribe>[0]>, [state: ProgressState]> = true;
export const leaves: Equal<typeof unsubscribe, () => void> = true;
// @ts-expect-error: the progress moves through its functions.
progress.state = { isEnabled: true, isStarted: true, progressCount: 1, value: 1 };
// @ts-expect-error: and what it gives never changes.
progress.state.value = 50;
// @ts-expect-error: the bar goes to a number.
progress.set('50');
