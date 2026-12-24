/**
 * One line of TypeScript with the tokens and colours of `CodeBlock`, but without an editor. Use it
 * where each line has its own state, such as the active line of the composition lab.
 */

import { Fragment, type ReactNode } from 'react';
import { typescriptLanguage } from '@codemirror/lang-javascript';
import { highlightCode } from '@lezer/highlight';
import { codeHighlight } from './theme.ts';

export function CodeLine({ text }: { readonly text: string }) {
  const parts: ReactNode[] = [];
  highlightCode(
    text,
    typescriptLanguage.parser.parse(text),
    codeHighlight,
    (part, classes) => {
      parts.push(
        classes === '' ? (
          <Fragment key={parts.length}>{part}</Fragment>
        ) : (
          <span key={parts.length} className={classes}>
            {part}
          </span>
        ),
      );
    },
    () => undefined,
  );
  return <code>{parts}</code>;
}
