import 'react';

// Invoker Commands, which React passes through as plain attributes but its
// types don't know yet.
declare module 'react' {
  interface ButtonHTMLAttributes<T> extends HTMLAttributes<T> {
    command?: 'show-modal' | 'close' | 'request-close' | undefined;
    /** The id of the element `command` acts on. */
    commandfor?: string | undefined;
  }
}
