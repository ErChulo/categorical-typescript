/**
 * A read-only code block with a grammar picked from the lesson data.
 *
 * CodeMirror 6 renders it, so the same engine and the same theme serve the display here
 * and the editable exercise later (ADR 0011 §1). The copy button still reads the stored
 * text, not this DOM, so whitespace and line breaks stay exact.
 */

import { useEffect, useRef, type CSSProperties } from 'react';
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
  wrap = true,
}: {
  readonly text: string;
  readonly language: BlockLanguage;
  readonly kind: BlockKind;
  readonly className?: string;
  /** False keeps every line whole; a long line scrolls inside the block. */
  readonly wrap?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parent = host.current;
    if (parent === null) return;

    const grammar = grammarFor(language, kind);
    const view = new EditorView({
      parent,
      state: EditorState.create({
        // A file ends with a line break, and that is not one more line to show.
        doc: text.replace(/\n$/, ''),
        extensions: [
          EditorState.readOnly.of(true),
          EditorView.editable.of(false),
          ...(wrap ? [EditorView.lineWrapping] : []),
          syntaxHighlighting(codeHighlight),
          displayTheme,
          ...(grammar === null ? [] : [grammar]),
        ],
      }),
    });

    // A block that scrolls must also scroll with the keyboard.
    const scroller = view.scrollDOM;
    const observer =
      wrap || typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(() => {
            if (scroller.scrollWidth > scroller.clientWidth) scroller.tabIndex = 0;
            else scroller.removeAttribute('tabindex');
          });
    observer?.observe(scroller);

    return () => {
      observer?.disconnect();
      view.destroy();
    };
  }, [text, language, kind, wrap]);

  // The editor guesses the height of lines that are not on the screen, and the page then jumps when
  // they come. Whole lines all have one height, so the block has its true height from the start.
  const lines = text.replace(/\n$/, '').split('\n').length;
  return (
    <div
      className={['cm-block', !wrap && 'is-whole', className].filter(Boolean).join(' ')}
      style={wrap ? undefined : ({ '--lines': lines } as CSSProperties)}
      ref={host}
    />
  );
}
