import type { AttributeValue } from '@kken94/ngx-progress/element';

/**
 * What the input of an option takes: a value of the option, the text of its attribute, as in `showBar="false"`, or
 * nothing, which leaves the option to `provideNgxProgress()` and then to its default.
 */
export type OptionInput<Value> = Value | AttributeValue<Value> | null | undefined;
