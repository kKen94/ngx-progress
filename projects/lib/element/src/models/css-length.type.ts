/**
 * A length of CSS: `0`, a number with its unit such as `2px` or `0.25rem`, or a function such as `var(--bar-height)`.
 * Percentages are left out: the element has no height of its own for them to refer to.
 */
export type CssLength =
  | '0'
  | `${number}${'px' | 'cm' | 'mm' | 'Q' | 'in' | 'pc' | 'pt'}`
  // Relative to the font of the element, or to that of the page with an `r`.
  | `${number}${'' | 'r'}${'em' | 'ex' | 'cap' | 'ch' | 'ic' | 'lh'}`
  // Relative to the viewport: the small, the large and the dynamic one of phones have a prefix of their own.
  | `${number}${'' | 's' | 'l' | 'd'}v${'w' | 'h' | 'i' | 'b' | 'min' | 'max'}`
  // Relative to the container of a container query.
  | `${number}cq${'w' | 'h' | 'i' | 'b' | 'min' | 'max'}`
  | `${'calc' | 'clamp' | 'max' | 'min' | 'var'}(${string})`;
