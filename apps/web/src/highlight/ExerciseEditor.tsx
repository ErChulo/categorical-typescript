/**
 * The editable exercise: the same CodeMirror engine and the same grammar as the display
 * blocks, plus a draft store. The learner's text is saved after each pause, so a reload
 * keeps it; the Settings export carries it (OI-033).
 *
 * The check compiles the draft and the accepted answers with `compileCommands` and compares the
 * words line by line. It does not run the text: the page has no shell, and learner code never
 * goes through `eval`. TypeScript runs in the workbench only (ADR 0030).
 */

import { useEffect, useRef, useState } from 'react';
import { EditorState } from '@codemirror/state';
import { syntaxHighlighting } from '@codemirror/language';
import { EditorView, keymap } from '@codemirror/view';
import { history, historyKeymap } from '@codemirror/commands';
import { checkExerciseAnswers, mismatchReason, type ExerciseCheck, type LessonExercise } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { useCode, useOptionalCode } from '../state/CodeContext.tsx';
import { InlineText } from '../components/InlineText.tsx';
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
  readonly level?: 'h2' | 'h3';
}

export function ExerciseEditor({ exercise, headingId, level = 'h3' }: ExerciseProps) {
  const code = useOptionalCode();
  // The preview sits outside the draft store, so it shows the task without the editor.
  if (code === null) return <ExercisePreview exercise={exercise} headingId={headingId} level={level} />;
  if (!code.ready) return null;
  return <LoadedEditor exercise={exercise} headingId={headingId} />;
}

function ExercisePreview({ exercise, headingId, level: Heading = 'h3' }: ExerciseProps) {
  const { t, pick } = useI18n();
  return (
    <section className="lesson-section exercise">
      <div className="section-head">
        <Heading id={headingId} tabIndex={-1}>
          {t('exercise.title')}
        </Heading>
      </div>
      <p><InlineText text={pick(exercise.prompt)} /></p>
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
  /** The learner compared the two and said that they do the same job (ADR 0031). */
  const [confirmed, setConfirmed] = useState(false);
  /** The text that "Clear my answer" removed, until the learner writes again. */
  const [cleared, setCleared] = useState<string | null>(null);
  const grading = exercise.grading;
  const labelId = `${exercise.id}-label`;

  useEffect(() => {
    const parent = host.current;
    if (parent === null) return;

    const grammar = grammarFor(exercise.language, exercise.kind);
    const editor = new EditorView({
      parent,
      state: EditorState.create({
        doc: latest.current,
        extensions: [
          history(),
          keymap.of(historyKeymap),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({ 'aria-labelledby': labelId }),
          syntaxHighlighting(codeHighlight),
          editorTheme,
          ...(grammar === null ? [] : [grammar]),
          EditorView.updateListener.of((update) => {
            if (!update.docChanged) return;
            latest.current = update.state.doc.toString();
            setCheck(null);
            setConfirmed(false);
            // The undo offer ends when the learner writes something new.
            setCleared(null);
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
  }, [exercise.id, exercise.language, exercise.kind, labelId, save]);

  const replaceText = (text: string): void => {
    const editor = view.current;
    if (editor === null) return;
    setCheck(null);
    editor.dispatch({
      changes: { from: 0, to: editor.state.doc.length, insert: text },
    });
    editor.focus();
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
      <p id={labelId}><InlineText text={pick(exercise.prompt)} /></p>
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
        {cleared === null ? (
          <button
            type="button"
            className="button button-ghost"
            onClick={() => {
              const text = latest.current;
              if (text === exercise.starter) return;
              reset(exercise.id);
              replaceText(exercise.starter);
              setCleared(text);
            }}
          >
            {t('exercise.restart')}
          </button>
        ) : (
          <button
            type="button"
            className="button button-ghost"
            onClick={() => {
              replaceText(cleared);
              setCleared(null);
            }}
          >
            {t('exercise.undoClear')}
          </button>
        )}
      </div>
      {check !== null && (
        <div
          className={`exercise-result ${check.passed || confirmed ? 'exercise-result-pass' : 'exercise-result-fail'}`}
          role="status"
        >
          <p className="exercise-result-head">
            {t(
              check.passed
                ? 'exercise.check.passed'
                : confirmed
                  ? 'exercise.confirmed'
                  : 'exercise.check.failed',
            )}
          </p>
          {!check.passed && !confirmed && (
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
          {!check.passed && !confirmed && grading !== undefined && (
            <details>
              <summary>{t('exercise.compare')}</summary>
              <CodeBlock
                text={grading.steps.map((step) => step.accepts[0]).join('\n')}
                language={exercise.language}
                kind={exercise.kind}
              />
              <p>{t('exercise.compareAsk')}</p>
              <button type="button" className="button" onClick={() => setConfirmed(true)}>
                {t('exercise.confirm')}
              </button>
            </details>
          )}
        </div>
      )}
      <p className="small muted">{t('exercise.note')}</p>
    </section>
  );
}
