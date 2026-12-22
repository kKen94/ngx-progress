import { HTML_ELEMENT, OPTION_ATTRIBUTES } from '../constants';
import {
  createParts,
  createStyleSheet,
  drawOptions,
  drawState,
  readColor,
  readFlag,
  readLabel,
  readLength,
  readNumber,
  readSpeed,
  upgradeOptions,
  writeOption,
} from '../helpers';
import type { CssLength, NgxProgressOptions, ProgressView, SpinnerSpeed } from '../models';
import { sharedProgress } from '../services';
import styles from './ngx-progress.element.css' with { type: 'text' };

/**
 * The element `<ngx-progress>`: a bar, a spinner and an overlay over the parent of the element, which show while the
 * progress of the page is on. The parent needs a `position`, such as `relative`, for the overlay to cover it.
 *
 * Each option is a property and an attribute: the attribute keeps the value, and the property reads it. A property set to
 * null or undefined goes back to its default. `NgxProgressOptions` describes them.
 */
export class NgxProgressElement extends HTML_ELEMENT implements NgxProgressOptions {
  /** The attributes whose changes the browser tells the element. */
  static readonly observedAttributes: readonly string[] = Object.values(OPTION_ATTRIBUTES);

  /** One for all the elements of the page, made with the first: a server, which cannot make it, loads this class too. */
  static #styleSheet: CSSStyleSheet | undefined;

  readonly #parts = createParts();

  readonly #view: ProgressView = {
    host: this,
    render: state => {
      drawState(this.#parts, state);
    },
  };

  constructor() {
    super();
    NgxProgressElement.#styleSheet ??= createStyleSheet(styles);
    const shadowRoot = this.attachShadow({ mode: 'open' });
    shadowRoot.adoptedStyleSheets = [NgxProgressElement.#styleSheet];
    shadowRoot.append(this.#parts.root);
  }

  get color(): string {
    return readColor(this);
  }
  set color(value: string | null | undefined) {
    writeOption(this, 'color', value);
  }

  get showSpinner(): boolean {
    return readFlag(this, 'showSpinner');
  }
  set showSpinner(value: boolean | null | undefined) {
    writeOption(this, 'showSpinner', value);
  }

  get showBar(): boolean {
    return readFlag(this, 'showBar');
  }
  set showBar(value: boolean | null | undefined) {
    writeOption(this, 'showBar', value);
  }

  get indeterminate(): boolean {
    return readFlag(this, 'indeterminate');
  }
  set indeterminate(value: boolean | null | undefined) {
    writeOption(this, 'indeterminate', value);
  }

  get barHeight(): CssLength {
    return readLength(this, 'barHeight');
  }
  set barHeight(value: CssLength | null | undefined) {
    writeOption(this, 'barHeight', value);
  }

  get spinnerDiameter(): CssLength {
    return readLength(this, 'spinnerDiameter');
  }
  set spinnerDiameter(value: CssLength | null | undefined) {
    writeOption(this, 'spinnerDiameter', value);
  }

  get initialValue(): number {
    return readNumber(this, 'initialValue', 0, 100);
  }
  set initialValue(value: number | null | undefined) {
    writeOption(this, 'initialValue', value);
  }

  get overlay(): boolean {
    return readFlag(this, 'overlay');
  }
  set overlay(value: boolean | null | undefined) {
    writeOption(this, 'overlay', value);
  }

  get overlayValue(): number {
    return readNumber(this, 'overlayValue', 0, 1);
  }
  set overlayValue(value: number | null | undefined) {
    writeOption(this, 'overlayValue', value);
  }

  get spinnerSpeed(): SpinnerSpeed {
    return readSpeed(this);
  }
  set spinnerSpeed(value: SpinnerSpeed | null | undefined) {
    writeOption(this, 'spinnerSpeed', value);
  }

  get label(): string {
    return readLabel(this);
  }
  set label(value: string | null | undefined) {
    writeOption(this, 'label', value);
  }

  /** Joins the progress of the page. The browser calls it when the element enters the page. */
  connectedCallback(): void {
    upgradeOptions(this);
    drawOptions(this.#parts, this);
    // A moment later, because Angular sets the options of an element after it enters the page, and lets nothing change the
    // signals of its service while it renders. The browser paints nothing in between.
    queueMicrotask(() => {
      if (this.isConnected) {
        sharedProgress.attach(this.#view);
      }
    });
  }

  /** Leaves the progress to the other bars. The browser calls it when the element leaves the page. */
  disconnectedCallback(): void {
    sharedProgress.detach(this.#view);
  }

  /** Applies the options again. The browser calls it when an attribute changes. */
  attributeChangedCallback(): void {
    drawOptions(this.#parts, this);
  }
}
