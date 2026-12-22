/**
 * Where the progress of the page is kept on the global object. The number is the major version: copies of the library with
 * the same one agree on what they find there.
 */
export const SHARED_PROGRESS_KEY: symbol = Symbol.for('@kken94/ngx-progress.v3');
