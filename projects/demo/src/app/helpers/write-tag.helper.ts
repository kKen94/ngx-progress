import { NgxProgressElement, type NgxProgressOptions } from '@kken94/ngx-progress/element';

/**
 * Writes `<ngx-progress>` with some options, as in a template of Angular.
 *
 * @param options - The options.
 * @returns The code, without the options that have their default.
 */
export function writeTemplate(options: NgxProgressOptions): string {
  const inputs = changedOptions(options).map(([name, value]) =>
    typeof value === 'string' ? `${name}="${escapeText(value)}"` : `[${name}]="${value}"`,
  );
  return inputs.length === 0 ? '<ngx-progress />' : `<ngx-progress${writeLines(inputs)}/>`;
}

/**
 * Writes `<ngx-progress>` with some options, as in the HTML of any page.
 *
 * @param options - The options.
 * @returns The code, without the options that have their default.
 */
export function writeHtml(options: NgxProgressOptions): string {
  const attributes = changedOptions(options).map(
    ([name, value]) => `${name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}="${escapeText(String(value))}"`,
  );
  return `<ngx-progress${attributes.length === 0 ? '' : writeLines(attributes)}></ngx-progress>`;
}

function changedOptions(options: NgxProgressOptions): [string, boolean | number | string][] {
  // A new element has the default options.
  const defaults = new NgxProgressElement();
  const names = Object.keys(options) as (keyof NgxProgressOptions)[];
  return names.filter(name => options[name] !== defaults[name]).map(name => [name, options[name]]);
}

function writeLines(attributes: readonly string[]): string {
  return `\n${attributes.map(attribute => `  ${attribute}\n`).join('')}`;
}

function escapeText(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
}
