import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EditorState } from '@codemirror/state';
import { syntaxHighlighting } from '@codemirror/language';
import { history as editHistory, historyKeymap } from '@codemirror/commands';
import { EditorView, keymap } from '@codemirror/view';
import { javascript } from '@codemirror/lang-javascript';
import {
  CAPSTONES,
  CAPSTONE_EVIDENCE_MAX,
  MAX_ATTEMPTS,
  MAX_CAPSTONE_PROJECT_LENGTH,
  capstoneMissingPrerequisites,
  nextVariant,
  type Capstone,
} from '@ct/course-core';
import { getCapstoneAssessment } from '../content/index.ts';
import { useI18n } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';
import { PrerequisiteLinks, PrerequisiteText } from '../components/PrerequisiteLinks.tsx';
import { useCode } from '../state/CodeContext.tsx';
import { codeHighlight } from '../highlight/theme.ts';
import { Brief } from '../components/Brief.tsx';
import {
  AttemptHistory,
  AttemptResultCard,
  ReviewedAttemptForm,
  correctAnswers,
  questionCount,
  type AttemptReview,
} from '../components/ReviewedAttempt.tsx';

const SAVE_DELAY_MS = 600;

const editorTheme = EditorView.theme({
  '&': { backgroundColor: 'transparent', fontSize: 'inherit' },
  '&.cm-focused': { outline: 'none' },
  '.cm-content': { fontFamily: 'inherit', padding: '0' },
  '.cm-line': { padding: '0' },
  '.cm-scroller': { fontFamily: 'inherit', lineHeight: 'inherit' },
  '.cm-gutters': { display: 'none' },
});

export function CapstonePage() {
  const { capstoneId } = useParams();
  const { t, lang, pick } = useI18n();
  const { record } = useProgress();
  const found = CAPSTONES.find((item) => item.id === capstoneId);

  if (found === undefined) {
    return (
      <div className="stack">
        <h1>404</h1>
        <p>{lang === 'es' ? 'Ese proyecto final no existe.' : 'That capstone does not exist.'}</p>
        <Link className="button" to={`/${lang}/curriculum`}>
          {t('capstone.back')}
        </Link>
      </div>
    );
  }

  const capstone = found;
  const missing = capstoneMissingPrerequisites(record, capstone);
  const locked = missing.length > 0;
  const passed = record.capstones[capstone.id]?.passedAt != null;
  const reviewStatus = getCapstoneAssessment(capstone.id)?.status ?? 'draft';

  return (
    <div className="stack">
      <nav className="small">
        <Link to={`/${lang}/curriculum`}>{t('capstone.back')}</Link>
      </nav>

      <header className="page-head">
        <h1>
          <span className="mono muted">{capstone.id}</span> {pick(capstone.title)}
        </h1>
        <div className="module-facts">
          <span>{capstone.required ? t('capstone.required') : t('capstone.optional')}</span>
          <span>
            {t('capstone.prerequisites')}:{' '}
            {capstone.prerequisites.length === 0 ? (
              t('curriculum.none')
            ) : (
              <PrerequisiteLinks ids={capstone.prerequisites} />
            )}
          </span>
          <span>
            {t('capstone.review')}: {t(`capstone.status.${reviewStatus}` as const)}
          </span>
        </div>
      </header>

      <Brief capstoneId={capstone.id} />

      {locked ? (
        <p className="banner banner-warn" role="status">
          <PrerequisiteText text={t('capstone.locked')} ids={missing} />
        </p>
      ) : passed ? (
        <p className="banner" role="status">
          {t('capstone.passed', { capstone: capstone.id })}
        </p>
      ) : (
        <CapstoneWorkspace capstone={capstone} />
      )}
    </div>
  );
}

function CapstoneWorkspace({ capstone }: { capstone: Capstone }) {
  const code = useCode();

  // Wait for the draft store before mounting the editor, so a reload starts from the saved source.
  if (!code.ready) return <p className="loading">…</p>;
  return <LoadedCapstoneWorkspace capstone={capstone} />;
}

function LoadedCapstoneWorkspace({ capstone }: { capstone: Capstone }) {
  const { t, lang, pick } = useI18n();
  const { record, submitCapstone, submitCapstoneAttempt, capstoneAttempts } = useProgress();
  const { draft, save } = useCode();
  const assessment = getCapstoneAssessment(capstone.id);
  const reviewedAssessment = assessment?.status === 'reviewed' ? assessment : null;
  const reviewed = reviewedAssessment !== null;
  const projectId = `${capstone.id}.PROJECT`;
  const notesId = `${capstone.id}.NOTES`;
  const notesFieldId = `${capstone.id}-notes`;
  const host = useRef<HTMLDivElement>(null);
  const codeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const notesTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latestCode = useRef(draft(projectId)?.text ?? '');
  const savedCode = useRef(latestCode.current);
  const latestNotes = useRef(draft(notesId)?.text ?? '');
  const savedNotes = useRef(latestNotes.current);
  const [codeStatus, setCodeStatus] = useState<'saved' | 'saving' | 'toolong'>('saved');
  const [notes, setNotes] = useState(latestNotes.current);
  const [notesStatus, setNotesStatus] = useState<'saved' | 'saving'>('saved');
  const [review, setReview] = useState<AttemptReview | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const history = capstoneAttempts(capstone.id);
  const total = questionCount(reviewedAssessment?.parts ?? []);
  const best = Math.max(0, ...history.map((attempt) => correctAnswers(attempt, total)));
  const variant = nextVariant(history);
  const last = history.at(-1);

  const saveCode = (text: string): void => {
    if (text.length > MAX_CAPSTONE_PROJECT_LENGTH) {
      setCodeStatus('toolong');
      return;
    }
    save(projectId, text, 'typescript', 'code');
    savedCode.current = text;
    setCodeStatus('saved');
  };

  useEffect(() => {
    const parent = host.current;
    if (parent === null) return;

    const editor = new EditorView({
      parent,
      state: EditorState.create({
        doc: latestCode.current,
        extensions: [
          editHistory(),
          keymap.of(historyKeymap),
          EditorView.lineWrapping,
          syntaxHighlighting(codeHighlight),
          editorTheme,
          javascript({ typescript: true }),
          EditorView.updateListener.of((update) => {
            if (!update.docChanged) return;
            latestCode.current = update.state.doc.toString();
            setCodeStatus('saving');
            clearTimeout(codeTimer.current);
            codeTimer.current = setTimeout(() => {
              saveCode(latestCode.current);
            }, SAVE_DELAY_MS);
          }),
        ],
      }),
    });
    return () => {
      clearTimeout(codeTimer.current);
      // A reload or route change must not drop the last keystrokes. Saving only changed text
      // keeps an untouched workspace from writing empty drafts, including StrictMode remounts.
      if (
        latestCode.current !== savedCode.current &&
        latestCode.current.length <= MAX_CAPSTONE_PROJECT_LENGTH
      ) {
        save(projectId, latestCode.current, 'typescript', 'code');
        savedCode.current = latestCode.current;
      }
      editor.destroy();
    };
  }, [projectId, save]);

  useEffect(() => {
    return () => {
      clearTimeout(notesTimer.current);
      if (latestNotes.current !== savedNotes.current && latestNotes.current.length <= CAPSTONE_EVIDENCE_MAX) {
        save(notesId, latestNotes.current, 'text', 'output');
        savedNotes.current = latestNotes.current;
      }
    };
  }, [notesId, save]);

  function changeNotes(text: string): void {
    latestNotes.current = text;
    setNotes(text);
    setNotesStatus('saving');
    clearTimeout(notesTimer.current);
    notesTimer.current = setTimeout(() => {
      if (text.length <= CAPSTONE_EVIDENCE_MAX) {
        save(notesId, text, 'text', 'output');
        savedNotes.current = text;
        setNotesStatus('saved');
      }
    }, SAVE_DELAY_MS);
  }

  function submit(): void {
    const outcome = submitCapstone(capstone.id, latestNotes.current);
    if (!outcome.ok) {
      setSubmitError(outcome.error);
      return;
    }
    setSubmitError(null);
  }

  return (
    <>
      <p className="banner" role="note">
        {reviewed ? t('capstone.reviewedNotice') : t('capstone.draftNotice')}
      </p>
      <p className="banner banner-warn" role="note" id="capstone-runtime-note">
        {t('capstone.runtimeNotice')}
      </p>

      <section>
        <h2>{t('capstone.workspace')}</h2>
        <p className="muted">{t('capstone.workspaceLead')}</p>
        <p className="form-field" id={`${capstone.id}-code-label`}>
          <span>{t('capstone.codeLabel')}</span>
        </p>
        <div
          className="exercise-editor capstone-editor"
          ref={host}
          data-language="typescript"
          role="group"
          aria-labelledby={`${capstone.id}-code-label`}
        />
        <div className="row-gap exercise-actions">
          <button type="button" className="button" disabled aria-describedby="capstone-runtime-note">
            {t('capstone.run')}
          </button>
          <span className="small muted">{t('capstone.runUnavailable')}</span>
          <span className="section-count mono" role="status">
            {codeStatus === 'saved'
              ? t('exercise.saved')
              : codeStatus === 'saving'
                ? t('exercise.saving')
                : t('capstone.tooLong', { max: MAX_CAPSTONE_PROJECT_LENGTH })}
          </span>
        </div>
      </section>

      <section>
        <label className="form-field">
          <span>{t('capstone.notesLabel')}</span>
          <textarea
            id={notesFieldId}
            className="textarea"
            rows={6}
            maxLength={CAPSTONE_EVIDENCE_MAX}
            value={notes}
            aria-describedby={`${capstone.id}-notes-hint`}
            onChange={(event) => changeNotes(event.target.value)}
          />
        </label>
        <p className="small muted" id={`${capstone.id}-notes-hint`}>
          {t('capstone.notesHint', { max: CAPSTONE_EVIDENCE_MAX })}{' '}
          <span role="status">
            {notesStatus === 'saved' ? t('exercise.saved') : t('exercise.saving')}
          </span>
        </p>
        {reviewed ? (
          <p className="small muted">{t('capstone.passEvidenceRule')}</p>
        ) : (
          <>
            {submitError !== null && (
              <p className="banner banner-warn" role="alert">
                {t('capstone.submitBlocked')} {submitError}
              </p>
            )}
            <div className="row-gap exercise-actions">
              <button type="button" className="button" onClick={submit}>
                {t('capstone.submit')}
              </button>
            </div>
          </>
        )}
      </section>

      {reviewedAssessment !== null && (
        <section>
          <h2>{t('capstone.assessmentTitle')}</h2>
          <p className="muted">{t('capstone.assessmentLead')}</p>
          <dl className="facts">
            <div>
              <dt>{t('assessment.variantLabel')}</dt>
              <dd className="mono">{variant === null ? '—' : `${variant}/${MAX_ATTEMPTS}`}</dd>
            </div>
            <div>
              <dt>{t('assessment.bestLabel')}</dt>
              <dd className="mono">
                {history.length === 0 ? '—' : `${best}/${total}`}
              </dd>
            </div>
          </dl>

          {last !== undefined && (
            <AttemptResultCard
              attempt={last}
              parts={reviewedAssessment.parts}
              headingLevel="h3"
              review={review}
            />
          )}

          {variant === null ? (
            <div className="stack">
              <p className="banner banner-warn" role="status">
                {t('capstone.noAttempts', { max: MAX_ATTEMPTS })}
              </p>
              <p className="row-gap">
                {['M13', 'M14'].map((id) => (
                  <Link key={id} className="button button-ghost" to={`/${lang}/chapter/${id}`}>
                    {t('capstone.openChapter', { module: id })}
                  </Link>
                ))}
                <Link className="button button-ghost" to={`/${lang}/settings`}>
                  {t('nav.settings')}
                </Link>
              </p>
            </div>
          ) : (
            <ReviewedAttemptForm
              assessmentId={capstone.id}
              parts={reviewedAssessment.parts}
              variant={variant}
              title={t('assessment.formTitle', { variant, max: MAX_ATTEMPTS })}
              rule={t('capstone.assessmentRule')}
              submitLabel={t('capstone.submitAttempt')}
              headingLevel="h3"
              draftId={`${capstone.id}.ANSWERS`}
              draftKey={`${record.activeRunId}/${capstone.id}/${variant}`}
              otherBlanks={
                notes.trim() === '' ? [{ id: notesFieldId, label: t('capstone.notesLabel') }] : []
              }
              onSubmit={(input, responses) => {
                const outcome = submitCapstoneAttempt(
                  capstone.id,
                  input,
                  responses,
                  latestNotes.current,
                );
                if (outcome.ok) setReview({ parts: reviewedAssessment.parts, responses });
                return outcome;
              }}
            />
          )}

          <AttemptHistory history={history} total={total} headingLevel="h3" />
        </section>
      )}
    </>
  );
}
