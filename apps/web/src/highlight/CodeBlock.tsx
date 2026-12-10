/**
 * A read-only code block with a grammar picked from the lesson data.
 *
 * CodeMirror 6 renders it, so the same engine and the same theme serve the display here
 * and the editable exercise later (ADR 0011 §1). The copy button still reads the stored
 * text, not this DOM, so whitespace and line breaks stay exact.
 */

import { useEffect, useRef } from 'react';
import { EditorState } from '@codemirror/state';
import { syntaxHighlighting } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import type { BlockKind, BlockLanguage } from '@ct/course-core';
import { grammarFor } from './grammar.ts';
import { codeHighlight } from './theme.ts';

const displayTheme = EditorView.theme({
  '&': { backgroundColor: 'transparent', fontSize: 'inherit' },
  '&.cm-focused': { outline: 'none' },
  '.cm-content': { fontFamily: 'inherit', padding: '0', caretColor: 'transparent' },
  '.cm-line': { padding: '0' },
  '.cm-scroller': { fontFamily: 'inherit', lineHeight: 'inherit' },
});

export function CodeBlock({
  text,
  language,
  kind,
  className,
}: {
  readonly text: string;
  readonly language: BlockLanguage;
  readonly kind: BlockKind;
  readonly className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parent = host.current;
    if (parent === null) return;

    const grammar = grammarFor(language, kind);
    const view = new EditorView({
      parent,
      state: EditorState.create({
        doc: text,
        extensions: [
          EditorState.readOnly.of(true),
          EditorView.editable.of(false),
          EditorView.lineWrapping,
          syntaxHighlighting(codeHighlight),
          displayTheme,
          ...(grammar === null ? [] : [grammar]),
        ],
      }),
    });

    return () => {
      view.destroy();
    };
  }, [text, language, kind]);

  return <div className={className === undefined ? 'cm-block' : `cm-block ${className}`} ref={host} />;
}
