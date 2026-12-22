import type { AttributeValue } from './attribute-value.type';
import type { KebabCase } from './kebab-case.type';
import type { NgxProgressOptions } from './ngx-progress-options.model';

/** The attributes of `<ngx-progress>`, such as `bar-height`, for the types of a framework that writes tags in JSX. */
export type NgxProgressAttributes = {
  [Option in keyof NgxProgressOptions as KebabCase<Option>]?: AttributeValue<NgxProgressOptions[Option]>;
};
