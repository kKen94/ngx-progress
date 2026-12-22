import { HttpContextToken } from '@angular/common/http';

/**
 * Keeps one request from showing any progress, such as one that the page repeats in the background:
 * `http.get(url, { context: new HttpContext().set(SKIP_NGX_PROGRESS, true) })`.
 */
export const SKIP_NGX_PROGRESS = new HttpContextToken<boolean>(() => false);
