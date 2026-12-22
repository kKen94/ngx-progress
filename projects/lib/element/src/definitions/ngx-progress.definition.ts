import { TAG_NAME } from '../constants';
import { NgxProgressElement } from '../elements';
import { defineOnce } from '../helpers';

// The tag, defined twice: for the types, so that `document.querySelector('ngx-progress')` returns its class, and for the
// page.
declare global {
  interface HTMLElementTagNameMap {
    'ngx-progress': NgxProgressElement;
  }
}

defineOnce(TAG_NAME, NgxProgressElement);
