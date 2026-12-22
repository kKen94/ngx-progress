/**
 * The class that the element extends: `HTMLElement`, or an empty class on a server, which has none and yet loads the
 * modules of the pages it renders.
 */
export const HTML_ELEMENT: typeof HTMLElement =
  // eslint-disable-next-line @typescript-eslint/no-extraneous-class -- it only lets the module load: no server makes an element
  typeof HTMLElement === 'undefined' ? (class {} as typeof HTMLElement) : HTMLElement;
