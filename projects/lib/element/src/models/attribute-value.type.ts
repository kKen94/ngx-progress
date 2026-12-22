/**
 * What the attribute of an option holds. A flag is `true`, `false`, or an attribute without a value, which is true: a
 * boolean is refused, because the frameworks that write attributes, such as React, remove the one that is `false`, and
 * the option would go back to its default. A number is itself or its digits, and a text is itself.
 */
export type AttributeValue<Value> = Value extends boolean
  ? '' | `${Value}`
  : Value extends number
    ? Value | `${Value}`
    : Value;
