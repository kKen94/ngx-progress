// The web component in the JSX of React 19, whose types take the tag of an element from this declaration: the one that the
// README gives.
import { type DetailedHTMLProps, type HTMLAttributes, type JSX, createRef } from 'react';
import type { NgxProgressAttributes, NgxProgressElement } from '@kken94/ngx-progress/element';

type NgxProgressProps = DetailedHTMLProps<HTMLAttributes<NgxProgressElement>, NgxProgressElement>;

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- React keeps the types of the tags in this one
  namespace JSX {
    interface IntrinsicElements {
      'ngx-progress': NgxProgressProps & NgxProgressAttributes;
    }
  }
}

export const ref = createRef<NgxProgressElement>();

export function Users(): JSX.Element {
  return (
    <section style={{ position: 'relative' }}>
      <ngx-progress ref={ref} className="users" show-bar="false" bar-height="2px" spinner-speed={7} />
    </section>
  );
}

export function Mistakes(): JSX.Element {
  return (
    <>
      {/* @ts-expect-error: a length has its unit. */}
      <ngx-progress bar-height="2" />
      {/* @ts-expect-error: React removes the attribute that is false, and the option would go back to true. */}
      <ngx-progress show-bar={false} />
      {/* @ts-expect-error: there is no such attribute. */}
      <ngx-progress heigth="2px" />
    </>
  );
}
