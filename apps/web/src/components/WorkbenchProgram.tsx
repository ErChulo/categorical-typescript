import { useEffect, useMemo, useRef, useState } from 'react';
import { EditorState } from '@codemirror/state';
import { syntaxHighlighting } from '@codemirror/language';
import { EditorView, keymap } from '@codemirror/view';
import { history, historyKeymap } from '@codemirror/commands';
import {
  addModelItem,
  MAX_CODE_LENGTH,
  removeModelItem,
  setCode,
  type WorkbenchProject,
} from '@ct/course-core';
import {
  caseState,
  placeOfLine,
  programOf,
  promptText,
  skeletonText,
  testsText,
  typesText,
  type ProgramPart,
} from '@ct/course-core/workbench-code';
import { CodeBlock } from '../highlight/CodeBlock.tsx';
import { grammarFor } from '../highlight/grammar.ts';
import { codeHighlight } from '../highlight/theme.ts';
import { useI18n } from '../i18n/index.tsx';
import { canLoadCompiler, loadCompiler, type CompilerClient } from '../lab/compilerClient.ts';
import { RUN_LIMIT_MS, runProgram, type RunResult } from '../lab/sandbox.ts';
import { nextId, stamp } from './WorkbenchModel.tsx';

type Edit = {
  project: WorkbenchProject;
  onChange: (project: WorkbenchProject) => void;
};

/** Stage 5: the types that the model and the predicates give. The learner reads them here. */
export function WorkbenchTypes({ project }: { project: WorkbenchProject }) {
  const { t } = useI18n();
  const text = typesText(project);
  return text === '' ? (
    <p className="small muted">{t('workbench.types.empty')}</p>
  ) : (
    <>
      <p className="small muted">{t('workbench.types.lead')}</p>
      <CodeBlock text={text} language="typescript" kind="code" />
    </>
  );
}

/** Stage 6: the function bodies. Null in the project means "show the generated skeleton". */
export function WorkbenchFunctions({ project, onChange }: Edit) {
  const { t } = useI18n();
  const skeleton = skeletonText(project);
  const text = project.code ?? skeleton;
  return (
    <>
      <p className="small muted" id="workbench-code-label">
        {t('workbench.code.lead')}
      </p>
      <CodeEditor
        text={text}
        labelId="workbench-code-label"
        onChange={(next) => {
          const result = setCode(project, next, stamp());
          if (result.ok) onChange(result.project);
        }}
      />
      {project.code !== null && (
        <p>
          <button
            type="button"
            className="button button-ghost"
            onClick={() => {
              const result = setCode(project, null, stamp());
              if (result.ok) onChange(result.project);
            }}
          >
            {t('workbench.code.reset')}
          </button>
        </p>
      )}
    </>
  );
}

function CodeEditor({
  text,
  labelId,
  onChange,
}: {
  text: string;
  labelId: string;
  onChange: (text: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const change = useRef(onChange);
  const first = useRef(text);
  /** True while the page, and not the learner, writes the text. */
  const silent = useRef(false);
  useEffect(() => {
    change.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const parent = host.current;
    if (parent === null) return;
    const grammar = grammarFor('typescript', 'code');
    const editor = new EditorView({
      parent,
      state: EditorState.create({
        doc: first.current,
        extensions: [
          history(),
          keymap.of(historyKeymap),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({ 'aria-labelledby': labelId }),
          EditorState.changeFilter.of((transaction) => transaction.newDoc.length <= MAX_CODE_LENGTH),
          syntaxHighlighting(codeHighlight),
          EditorView.theme({
            '&': { backgroundColor: 'transparent' },
            '&.cm-focused': { outline: 'none' },
            '.cm-content': { fontFamily: 'inherit', padding: '0' },
            '.cm-line': { padding: '0' },
            '.cm-scroller': { fontFamily: 'inherit', lineHeight: 'inherit' },
          }),
          ...(grammar === null ? [] : [grammar]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged && !silent.current) change.current(update.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = editor;
    return () => editor.destroy();
  }, [labelId]);

  // The skeleton follows the model until the learner writes, and an import brings another text.
  useEffect(() => {
    const editor = view.current;
    if (editor === null || editor.state.doc.toString() === text) return;
    silent.current = true;
    editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: text } });
    silent.current = false;
  }, [text]);

  return <div className="exercise-editor" ref={host} data-language="typescript" />;
}

/** Stage 7, first part: cases with an expected result that comes from the requirement. */
export function WorkbenchCases({ project, onChange }: Edit) {
  const { t } = useI18n();
  const [predicateId, setPredicateId] = useState('');
  const [values, setValues] = useState<Record<string, string>>({});
  const [expected, setExpected] = useState('');
  const [error, setError] = useState<string | null>(null);
  const predicate = project.predicates.find((item) => item.id === predicateId) ?? project.predicates[0];

  if (predicate === undefined) return <p className="small muted">{t('workbench.tests.needPredicate')}</p>;

  function add(): void {
    if (predicate === undefined) return;
    const result = addModelItem(
      project,
      'cases',
      {
        id: nextId(project.cases, 'CA-'),
        predicateId: predicate.id,
        values: Object.fromEntries(predicate.inputs.map((input) => [input.id, values[input.id] ?? ''])),
        expected: expected === 'true',
      },
      stamp(),
    );
    setError(result.ok ? null : result.error);
    if (!result.ok) return;
    onChange(result.project);
    setValues({});
    setExpected('');
  }

  return (
    <>
      <p className="small muted">{t('workbench.tests.lead')}</p>
      <ul className="predicate-items">
        {project.cases.map((item) => {
          const owner = project.predicates.find((candidate) => candidate.id === item.predicateId);
          if (owner === undefined) return null;
          const state = caseState(owner, item);
          const inputs = owner.inputs.map((input) => `${input.name}: ${item.values[input.id] ?? '?'}`).join(', ');
          return (
            <li key={item.id}>
              <span className="mono small">{item.id}</span>
              <code>
                {owner.name}({inputs}) = {String(item.expected)}
              </code>
              <span className={state === 'agrees' ? 'tag' : 'tag tag-warn'}>
                {t(`workbench.tests.${state}` as const)}
              </span>
              <button
                type="button"
                className="button button-ghost button-small"
                aria-label={`${t('workbench.remove')}: ${item.id}`}
                onClick={() => onChange(removeModelItem(project, 'cases', item.id, stamp()))}
              >
                {t('workbench.remove')}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="form-row">
        <label className="form-field">
          <span>{t('workbench.stage.logic')}</span>
          <select
            className="select"
            value={predicate.id}
            onChange={(event) => {
              setPredicateId(event.target.value);
              setValues({});
            }}
          >
            {project.predicates.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        {predicate.inputs.map((input) => (
          <label key={input.id} className="form-field">
            <span>
              {input.name} ({input.type})
            </span>
            <input
              className="input"
              value={values[input.id] ?? ''}
              onChange={(event) => setValues({ ...values, [input.id]: event.target.value })}
            />
          </label>
        ))}
        <label className="form-field">
          <span>{t('workbench.tests.expected')}</span>
          <select className="select" value={expected} onChange={(event) => setExpected(event.target.value)}>
            <option value="">{t('workbench.predicates.pickValue')}</option>
            <option value="true">true</option>
            <option value="false">false</option>
          </select>
        </label>
        <button
          type="button"
          className="button"
          disabled={expected === '' || predicate.inputs.length === 0}
          onClick={add}
        >
          {t('workbench.tests.add')}
        </button>
      </div>
      {error !== null && (
        <p className="small warn-text" role="alert">
          {error}
        </p>
      )}
    </>
  );
}

interface Finding {
  readonly part: ProgramPart;
  readonly line: number;
  readonly code: number;
  readonly message: string;
}

type Outcome =
  | { readonly kind: 'errors'; readonly findings: readonly Finding[] }
  | { readonly kind: 'checked' }
  | { readonly kind: 'ran'; readonly run: RunResult };

/** Stage 7, second part: the pinned compiler checks the program, and the sandbox runs it. */
export function WorkbenchRun({ project }: { project: WorkbenchProject }) {
  const { t } = useI18n();
  const [compiler, setCompiler] = useState<CompilerClient | null>(null);
  const [busy, setBusy] = useState<'load' | 'check' | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<{ readonly text: string; readonly value: Outcome } | null>(null);
  const program = useMemo(() => programOf(project), [project]);

  if (!canLoadCompiler) return <p className="small muted">{t('workbench.run.unavailable')}</p>;

  /** A failure of the compiler is not a type error of the learner, so it has its own message. */
  async function guarded(kind: 'load' | 'check', work: () => Promise<void>): Promise<void> {
    setBusy(kind);
    setFailure(null);
    try {
      await work();
    } catch (error) {
      setFailure(error instanceof Error ? error.message : String(error));
    }
    setBusy(null);
  }

  const check = (run: boolean): Promise<void> =>
    guarded('check', async () => {
      if (compiler === null) return;
      setOutcome(null);
      const result = await compiler.check(program.text);
      const value: Outcome =
        result.output === null
          ? {
              kind: 'errors',
              findings: result.diagnostics.map((item) => ({ ...item, ...placeOfLine(program, item.line) })),
            }
          : run
            ? { kind: 'ran', run: await runProgram(result.output) }
            : { kind: 'checked' };
      setOutcome({ text: program.text, value });
    });

  // A result belongs to one program. After an edit it says nothing, so it goes away.
  const shown = outcome !== null && outcome.text === program.text ? outcome.value : null;

  return (
    <>
      <p className="small muted">{t('workbench.run.lead', { seconds: RUN_LIMIT_MS / 1000 })}</p>
      <div className="row-gap exercise-actions">
        {compiler === null ? (
          <button
            type="button"
            className="button"
            disabled={busy !== null}
            onClick={() => {
              void guarded('load', async () => {
                setCompiler(await loadCompiler());
              });
            }}
          >
            {t(busy === 'load' ? 'workbench.run.loading' : 'workbench.run.load')}
          </button>
        ) : (
          <>
            <button type="button" className="button" disabled={busy !== null} onClick={() => void check(false)}>
              {t('workbench.run.check')}
            </button>
            <button type="button" className="button" disabled={busy !== null} onClick={() => void check(true)}>
              {t('workbench.run.run')}
            </button>
          </>
        )}
      </div>
      {failure !== null && (
        <p className="small warn-text" role="alert">
          {t('workbench.run.failed')} {failure}
        </p>
      )}
      <div role="status">{shown !== null && <OutcomeView outcome={shown} hasTests={testsText(project) !== ''} />}</div>
    </>
  );
}

function OutcomeView({ outcome, hasTests }: { outcome: Outcome; hasTests: boolean }) {
  const { t } = useI18n();
  if (outcome.kind === 'checked') {
    return (
      <div className="exercise-result exercise-result-pass">
        <p className="exercise-result-head">{t('workbench.run.noErrors')}</p>
        <p>{t('workbench.run.limits')}</p>
      </div>
    );
  }
  if (outcome.kind === 'errors') {
    return (
      <div className="exercise-result exercise-result-fail">
        <p className="exercise-result-head">{t('workbench.run.errors', { count: outcome.findings.length })}</p>
        <ul className="exercise-result-list">
          {outcome.findings.map((item, index) => (
            <li key={index}>
              {t('workbench.run.place', { part: t(`workbench.stage.${item.part}` as const), line: item.line })}{' '}
              <span className="mono">TS{item.code}</span> <span lang="en">{item.message}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  const { status, lines } = outcome.run;
  const failed = lines.filter((line) => line.startsWith('FAIL ')).length;
  const passed = status === 'done' && failed === 0;
  const head =
    status === 'timeout'
      ? t('workbench.run.timeout', { seconds: RUN_LIMIT_MS / 1000 })
      : status === 'error'
        ? t('workbench.run.threw')
        : !hasTests
          ? t('workbench.run.noTests')
          : failed > 0
            ? t('workbench.run.testsFailed', { count: failed })
            : t('workbench.run.testsPassed');
  return (
    <div className={`exercise-result ${passed ? 'exercise-result-pass' : 'exercise-result-fail'}`}>
      <p className="exercise-result-head">{head}</p>
      {lines.length > 0 && <pre className="workbench-output">{lines.join('\n')}</pre>}
      <p>{t('workbench.run.limits')}</p>
    </div>
  );
}

/** The prompt is text to copy. The course has no model and sends nothing. */
export function WorkbenchPrompt({ project }: { project: WorkbenchProject }) {
  const { t, lang } = useI18n();
  const [copied, setCopied] = useState<boolean | null>(null);
  const text = promptText(project, lang);
  return (
    <details className="self-check">
      <summary>{t('workbench.prompt.title')}</summary>
      <p className="small muted">{t('workbench.prompt.lead')}</p>
      <textarea className="textarea mono" rows={12} readOnly value={text} aria-label={t('workbench.prompt.title')} />
      <button
        type="button"
        className="button"
        onClick={() => {
          Promise.resolve()
            .then(() => navigator.clipboard.writeText(text))
            .then(
              () => setCopied(true),
              () => setCopied(false),
            );
        }}
      >
        {t('workbench.prompt.copy')}
      </button>{' '}
      <span className="small" role="status">
        {copied === null ? '' : t(copied ? 'workbench.prompt.copied' : 'workbench.prompt.notCopied')}
      </span>
    </details>
  );
}
