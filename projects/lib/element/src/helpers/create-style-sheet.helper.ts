/**
 * Makes a style sheet from script. A `<style>` tag would not do: a page whose security policy forbids inline styles
 * refuses it.
 *
 * @param css - The rules.
 * @returns The style sheet.
 */
export function createStyleSheet(css: string): CSSStyleSheet {
  const styleSheet = new CSSStyleSheet();
  // The page that Jest gives to the tests of an application lacks this function, and draws nothing anyway.
  if ('replaceSync' in styleSheet) {
    styleSheet.replaceSync(css);
  }
  return styleSheet;
}
