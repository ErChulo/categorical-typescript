/**
 * The editable exercise: the same CodeMirror engine and the same grammar as the display
 * blocks, plus a draft store. The learner's text is saved after each pause, so a reload
 * keeps it; the Settings export carries it (OI-033).
 *
 * This editor does not grade. Deterministic grading waits for the browser compiler (OI-006).
 */

import { useEffect, useRef, useState } from 'react';
import { EditorState } from '@codemirror/state';
import { syntaxHighlighting } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import type { LessonExercise } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { useCode } from '../state/CodeContext.tsx';
import { grammarFor } from './grammar.ts';
import { codeHighlight } from './theme.ts';

const SAVE_DELAY_MS = 600;

const editorTheme = EditorView.theme({
  '&': { backgroundColor: 'transparent', fontSize: 'inherit' },
  '&.cm-focused': { outline: 'none' },
  '.cm-content': { fontFamily: 'inherit', padding: '0' },
  '.cm-line': { padding: '0' },
  '.cm-scroller': { fontFamily: 'inherit', lineHeight: 'inherit' },
  '.cm-gutters': { display: 'none' },
});

export function ExerciseEditor({ exercise }: { exercise: LessonExercise }) {
  const { ready } = useCode();
  if (!ready) return null;
  return <LoadedEditor exercise={exercise} />;
}

function LoadedEditor({ exercise }: { exercise: LessonExercise }) {
  const { t, pick } = useI18n();
  const { draft, save, reset } = useCode();
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef(draft(exercise.id)?.text ?? exercise.starter);
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    const parent = host.current;
    if (parent === null) return;

    const grammar = grammarFor(exercise.language, exercise.kind);
    const editor = new EditorView({
      parent,
      state: EditorState.create({
        doc: latest.current,
        extensions: [
          EditorView.lineWrapping,
          syntaxHighlighting(codeHighlight),
          editorTheme,
          ...(grammar === null ? [] : [grammar]),
          EditorView.updateListener.of((update) => {
            if (!update.docChanged) return;
            latest.current = update.state.doc.toString();
            setSaved(false);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => {
              save(exercise.id, latest.current, exercise.language, exercise.kind);
              setSaved(true);
            }, SAVE_DELAY_MS);
          }),
        ],
      }),
    });
    view.current = editor;

    return () => {
      clearTimeout(timer.current);
      // A reload or a lesson switch must not drop the last keystrokes.
      save(exercise.id, latest.current, exercise.language, exercise.kind);
      editor.destroy();
    };
  }, [exercise.id, exercise.language, exercise.kind, save]);

  const restore = (): void => {
    const editor = view.current;
    if (editor === null) return;
    editor.dispatch({
      changes: { from: 0, to: editor.state.doc.length, insert: exercise.starter },
    });
  };

  return (
    <section className="lesson-section exercise">
      <div className="section-head">
        <h3>{t('exercise.title')}</h3>
        <span className="section-count mono" role="status">
          {saved ? t('exercise.saved') : t('exercise.saving')}
        </span>
      </div>
      <p>{pick(exercise.prompt)}</p>
      <div className="exercise-editor" ref={host} data-language={exercise.language} />
      <div className="row-gap exercise-actions">
        <button
          type="button"
          className="button button-ghost"
          onClick={() => {
            reset(exercise.id);
            restore();
          }}
        >
          {t('exercise.restart')}
        </button>
      </div>
      <p className="small muted">{t('exercise.note')}</p>
    </section>
  );
}
