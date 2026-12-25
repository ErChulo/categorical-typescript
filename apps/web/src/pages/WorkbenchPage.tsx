import { useEffect, useState } from 'react';
import {
  ANNOTATION_ROLES,
  MAX_NOTE_LENGTH,
  MAX_REQUIREMENT_LENGTH,
  MAX_TERM_LENGTH,
  MAX_TITLE_LENGTH,
  addAnnotation,
  createWorkbenchProject,
  removeAnnotation,
  setRequirement,
  setTitle,
  staleAnnotations,
  type AnnotationRole,
  type WorkbenchProject,
} from '@ct/course-core';
import { WorkbenchPredicates } from '../components/WorkbenchPredicates.tsx';
import { WORKBENCH_EXAMPLE } from '../content/workbenchExample.ts';
import { useI18n } from '../i18n/index.tsx';
import type { MessageKey } from '../i18n/en.ts';
import { clearWorkbench, loadWorkbench, saveWorkbench } from '../storage/workbenchStore.ts';

const UNBUILT = ['model', 'types', 'code', 'tests'] as const;

const ROLE_KEY: Record<AnnotationRole, MessageKey> = {
  entity: 'workbench.role.entity',
  attribute: 'workbench.role.attribute',
  value: 'workbench.role.value',
  predicate: 'workbench.role.predicate',
  rule: 'workbench.role.rule',
};

function nextAnnotationId(project: WorkbenchProject): string {
  const highest = project.annotations.reduce((max, annotation) => {
    const match = /(\d+)$/.exec(annotation.id);
    return match === null ? max : Math.max(max, Number(match[1]));
  }, 0);
  return `AN-${String(highest + 1).padStart(2, '0')}`;
}

export function WorkbenchPage() {
  const { t, lang } = useI18n();
  const [project, setProject] = useState<WorkbenchProject | null>(null);
  const [loaded, setLoaded] = useState(false);
  /** A stored draft that failed its check. The page keeps it and never writes over it. */
  const [blocked, setBlocked] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [warning, setWarning] = useState<string | null>(null);
  const [term, setTerm] = useState('');
  const [role, setRole] = useState<AnnotationRole>('entity');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [annotationError, setAnnotationError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadWorkbench().then((outcome) => {
      if (cancelled) return;
      if (outcome.project !== null) {
        setProject(outcome.project);
      } else if (outcome.warning !== null) {
        setBlocked(outcome.warning);
      } else {
        setProject(createWorkbenchProject('WB-1', new Date().toISOString()));
      }
      setWarning(outcome.warning);
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Autosave, because a draft that the learner forgot to save is lost work.
  useEffect(() => {
    if (!loaded || project === null) return;
    setStatus('saving');
    const timer = window.setTimeout(() => {
      void saveWorkbench(project).then((ok) => setStatus(ok ? 'saved' : 'error'));
    }, 500);
    return () => window.clearTimeout(timer);
  }, [loaded, project]);

  if (blocked !== null) {
    return (
      <div className="stack">
        <header className="page-head">
          <h1>{t('workbench.title')}</h1>
          <p className="lead">{t('workbench.lead')}</p>
        </header>
        <p className="banner banner-warn" role="alert">
          {t('workbench.blocked')} {blocked}
        </p>
        <button
          type="button"
          className="button"
          onClick={() => {
            void clearWorkbench();
            setProject(createWorkbenchProject('WB-1', new Date().toISOString()));
            setBlocked(null);
            setWarning(null);
          }}
        >
          {t('workbench.startNew')}
        </button>
      </div>
    );
  }

  if (project === null) return <p className="loading">…</p>;

  const stale = staleAnnotations(project);
  const staleById = new Map(stale.map((item) => [item.id, item.missing] as const));
  const stamp = (): string => new Date().toISOString();

  const empty =
    project.requirement.en.trim() === '' &&
    project.requirement.es.trim() === '' &&
    project.annotations.length === 0;

  /** One fictional requirement with its annotations, so the first visit is not a blank page. */
  function fillExample(): void {
    if (project === null) return;
    let next = setTitle(project, WORKBENCH_EXAMPLE.title[lang], stamp());
    next = setRequirement(next, 'en', WORKBENCH_EXAMPLE.requirement.en, stamp());
    next = setRequirement(next, 'es', WORKBENCH_EXAMPLE.requirement.es, stamp());
    for (const { role: kind, term: words } of WORKBENCH_EXAMPLE.annotations) {
      const result = addAnnotation(next, { term: words[lang], role: kind }, nextAnnotationId(next), stamp());
      if (result.ok) next = result.project;
    }
    setProject(next);
  }

  function add(): void {
    if (project === null) return;
    const result = addAnnotation(
      project,
      { term, role, note },
      nextAnnotationId(project),
      stamp(),
    );
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setProject(result.project);
    setTerm('');
    setNote('');
    setFormError(null);
    setAnnotationError(null);
  }

  return (
    <div className="stack">
      <header className="page-head">
        <h1>{t('workbench.title')}</h1>
        <p className="lead">{t('workbench.lead')}</p>
      </header>

      <p className="banner" role="status">
        {t('workbench.status')}
      </p>

      {warning !== null && (
        <p className="banner banner-warn" role="alert">
          {warning}
        </p>
      )}

      {status === 'error' && (
        <p className="banner banner-warn" role="alert">
          {t('workbench.saveError')}
        </p>
      )}

      <section>
        <h2>{t('workbench.stage.requirement')}</h2>
        <p className="small muted">{t('workbench.fiction')}</p>
        {empty && (
          <p>
            <button type="button" className="button button-ghost" onClick={fillExample}>
              {t('workbench.example')}
            </button>
          </p>
        )}

        <label className="form-field">
          <span>{t('workbench.projectTitle')}</span>
          <input
            className="input"
            type="text"
            maxLength={MAX_TITLE_LENGTH}
            value={project.title}
            onChange={(event) => setProject(setTitle(project, event.target.value, stamp()))}
          />
        </label>

        <label className="form-field">
          <span>{t('workbench.requirement.en')}</span>
          <textarea
            className="textarea"
            rows={4}
            maxLength={MAX_REQUIREMENT_LENGTH}
            lang="en"
            value={project.requirement.en}
            onChange={(event) =>
              setProject(setRequirement(project, 'en', event.target.value, stamp()))
            }
          />
        </label>

        <label className="form-field">
          <span>{t('workbench.requirement.es')}</span>
          <textarea
            className="textarea"
            rows={4}
            maxLength={MAX_REQUIREMENT_LENGTH}
            lang="es"
            value={project.requirement.es}
            onChange={(event) =>
              setProject(setRequirement(project, 'es', event.target.value, stamp()))
            }
          />
        </label>
      </section>

      <section>
        <h2>{t('workbench.stage.annotation')}</h2>

        <div className="form-row">
          <label className="form-field">
            <span>{t('workbench.term')}</span>
            <input
              className="input"
              type="text"
              maxLength={MAX_TERM_LENGTH}
              value={term}
              onChange={(event) => setTerm(event.target.value)}
            />
          </label>
          <label className="form-field">
            <span>{t('workbench.role')}</span>
            <select
              className="select"
              value={role}
              onChange={(event) => {
                const value = event.target.value;
                if (ANNOTATION_ROLES.includes(value as AnnotationRole)) {
                  setRole(value as AnnotationRole);
                }
              }}
            >
              {ANNOTATION_ROLES.map((item) => (
                <option key={item} value={item}>
                  {t(ROLE_KEY[item])}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span>{t('workbench.note')}</span>
            <input
              className="input"
              type="text"
              maxLength={MAX_NOTE_LENGTH}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
        </div>

        {formError !== null && (
          <p className="small warn-text" role="alert">
            {formError}
          </p>
        )}

        <button type="button" className="button" onClick={add}>
          {t('workbench.add')}
        </button>

        {project.annotations.length === 0 ? (
          <p className="muted small">{t('workbench.empty')}</p>
        ) : (
          <ul className="annotation-list">
            {project.annotations.map((annotation) => {
              const missing = staleById.get(annotation.id);
              return (
                <li key={annotation.id} className="annotation">
                  <div className="annotation-head">
                    <span className="mono">{annotation.term}</span>
                    <span className="tag">{t(ROLE_KEY[annotation.role])}</span>
                    {missing !== undefined && (
                      <span className="tag tag-warn">{t('workbench.stale')}</span>
                    )}
                    <button
                      type="button"
                      className="button button-ghost button-small"
                      onClick={() => {
                        const result = removeAnnotation(project, annotation.id, stamp());
                        if (!result.ok) {
                          setAnnotationError(result.error);
                          return;
                        }
                        setAnnotationError(null);
                        setProject(result.project);
                      }}
                    >
                      {t('workbench.remove')}
                    </button>
                  </div>
                  {annotation.note !== '' && <p className="small muted">{annotation.note}</p>}
                </li>
              );
            })}
          </ul>
        )}

        {annotationError !== null && (
          <p className="small warn-text" role="alert">
            {annotationError}
          </p>
        )}

        <p className="small muted" role="status">
          {status === 'saved'
            ? t('workbench.saved')
            : status === 'saving'
              ? t('workbench.saving')
              : t('workbench.draftNotice')}
        </p>
      </section>

      <section className="workbench-predicates">
        <h2>{t('workbench.stage.logic')}</h2>
        <WorkbenchPredicates project={project} onChange={setProject} />
      </section>

      <details className="self-check">
        <summary>{t('workbench.unbuilt', { count: UNBUILT.length })}</summary>
        <ul>
          {UNBUILT.map((stage) => (
            <li key={stage}>{t(`workbench.stage.${stage}` as const)}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
