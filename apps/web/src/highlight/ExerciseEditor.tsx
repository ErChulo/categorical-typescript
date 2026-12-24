/**
 * The editable exercise: the same CodeMirror engine and the same grammar as the display
 * blocks, plus a draft store. The learner's text is saved after each pause, so a reload
 * keeps it; the Settings export carries it (OI-033).
 *
 * The check compiles the draft and the accepted answers with `compileCommands` and compares the
 * words line by line. It does not run the text: the page has no shell, and learner code never
 * goes through `eval`. A TypeScript exercise waits for a browser TypeScript compiler (OI-035).
 */

import { useEffect, useRef, useState } from 'react';
import { EditorState } from '@codemirror/state';
import { syntaxHighlighting } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import { checkExerciseAnswers, mismatchReason, type ExerciseCheck, type LessonExercise } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { useCode, useOptionalCode } from '../state/CodeContext.tsx';
import { CodeBlock } from './CodeBlock.tsx';
import { grammarFor } from './grammar.ts';
import { codeHighlight } from './theme.ts';

const SAVE_DELAY_MS = 600;

const editorTheme = EditorView.theme({
  '&': { backgroundColor: 'transparent', fontSize: 'inherit' },
  // The frame around the editor shows the focus ring.
  '&.cm-focused': { outline: 'none' },
  '.cm-content': { fontFamily: 'inherit', padding: '0' },
  '.cm-line': { padding: '0' },
  '.cm-scroller': { fontFamily: 'inherit', lineHeight: 'inherit' },
  '.cm-gutters': { display: 'none' },
});

interface ExerciseProps {
  readonly exercise: LessonExercise;
  readonly headingId?: string | undefined;
}

export function ExerciseEditor({ exercise, headingId }: ExerciseProps) {
  const code = useOptionalCode();
  // The preview sits outside the draft store, so it shows the task without the editor.
  if (code === null) return <ExercisePreview exercise={exercise} headingId={headingId} />;
  if (!code.ready) return null;
  return <LoadedEditor exercise={exercise} headingId={headingId} />;
}

function ExercisePreview({ exercise, headingId }: ExerciseProps) {
  const { t, pick } = useI18n();
  return (
    <section className="lesson-section exercise">
      <div className="section-head">
        <h3 id={headingId} tabIndex={-1}>
          {t('exercise.title')}
        </h3>
      </div>
      <p>{pick(exercise.prompt)}</p>
      <CodeBlock text={exercise.starter} language={exercise.language} kind={exercise.kind} />
    </section>
  );
}

function LoadedEditor({ exercise, headingId }: ExerciseProps) {
  const { t, pick } = useI18n();
  const { draft, save, reset } = useCode();
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef(draft(exercise.id)?.text ?? exercise.starter);
  const [saved, setSaved] = useState(true);
  const [check, setCheck] = useState<ExerciseCheck | null>(null);
  const grading = exercise.grading;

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
            setCheck(null);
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
    setCheck(null);
    editor.dispatch({
      changes: { from: 0, to: editor.state.doc.length, insert: exercise.starter },
    });
  };

  return (
    <section className="lesson-section exercise">
      <div className="section-head">
        <h3 id={headingId} tabIndex={-1}>
          {t('exercise.title')}
        </h3>
        <span className="section-count mono" role="status">
          {saved ? t('exercise.saved') : t('exercise.saving')}
        </span>
      </div>
      <p>{pick(exercise.prompt)}</p>
      <div className="exercise-editor" ref={host} data-language={exercise.language} />
      <div className="row-gap exercise-actions">
        {grading !== undefined && (
          <button
            type="button"
            className="button"
            onClick={() => {
              setCheck(checkExerciseAnswers(grading, latest.current));
            }}
          >
            {t('exercise.check')}
          </button>
        )}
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
      {check !== null && (
        <div
          className={`exercise-result ${check.passed ? 'exercise-result-pass' : 'exercise-result-fail'}`}
          role="status"
        >
          <p className="exercise-result-head">
            {check.passed ? t('exercise.check.passed') : t('exercise.check.failed')}
          </p>
          {!check.passed && (
            <ul className="exercise-result-list">
              {check.findings
                .filter((finding) => finding.code !== 'match')
                .map((finding) => (
                  <li key={`line-${finding.line}`}>
                    {finding.code === 'mismatch' && (
                      <>
                        {t('exercise.check.mismatch', { line: finding.line, step: finding.step })}
                        {grading !== undefined &&
                          ` ${t(`exercise.reason.${mismatchReason(grading, latest.current, finding)}` as const)}`}
                      </>
                    )}
                    {finding.code === 'unexpected' &&
                      t('exercise.check.unexpected', { line: finding.line })}
                    {finding.code === 'empty-command' &&
                      t('exercise.check.empty', { line: finding.line })}
                  </li>
                ))}
              {check.missing.map((step) => (
                <li key={`missing-${step}`}>{t('exercise.check.missing', { step })}</li>
              ))}
              {check.diagnostics.map((diagnostic) => (
                <li key={`quote-${diagnostic.line}-${diagnostic.column}`}>
                  {t('exercise.check.quote', { line: diagnostic.line })}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <p className="small muted">{t('exercise.note')}</p>
    </section>
  );
}
