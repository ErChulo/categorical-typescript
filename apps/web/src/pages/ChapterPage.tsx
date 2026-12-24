import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  CAPSTONES,
  COURSE_MODULES,
  PHASE_TITLES,
  chapterResetScope,
  deriveModuleStatus,
  lessonProgress,
  missingPrerequisites,
  modulesFor,
  resolveSourceRefs,
  type LessonContent,
} from '@ct/course-core';
import { getLesson } from '../content/index.ts';
import { useI18n } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';
import { InlineText } from '../components/InlineText.tsx';
import { anchorOf, sectionAnchors } from '../components/lessonForms.ts';
import { LessonBody } from '../components/LessonBody.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';

export function ChapterPage() {
  const { moduleId } = useParams();
  const location = useLocation();
  const { t, lang, pick } = useI18n();
  const { record, markLesson, resetChapter } = useProgress();
  const [keptOpen, setKeptOpen] = useState<ReadonlySet<string>>(new Set());
  const [toggled, setToggled] = useState<ReadonlyMap<string, boolean>>(new Map());
  const [activeLesson, setActiveLesson] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resetNotice, setResetNotice] = useState<{
    readonly moduleId: string;
    readonly text: string;
    readonly error: boolean;
  } | null>(null);
  const resetBusy = useRef(false);
  const resetTrigger = useRef<HTMLButtonElement>(null);
  const resetConfirm = useRef<HTMLButtonElement>(null);
  const resetNoticeRef = useRef<HTMLParagraphElement>(null);
  const focusReturn = useRef(false);

  useEffect(() => {
    if (confirmingReset) {
      resetConfirm.current?.focus();
      focusReturn.current = true;
      return;
    }
    if (!focusReturn.current) return;
    focusReturn.current = false;
    // A successful reset removes the trigger; the result notice takes focus instead.
    if (resetTrigger.current !== null) resetTrigger.current.focus();
    else resetNoticeRef.current?.focus();
  }, [confirmingReset]);

  useEffect(() => {
    if (!confirmingReset) return;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setConfirmingReset(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [confirmingReset]);

  useEffect(() => {
    const nodes = Array.from(
      document.querySelectorAll<HTMLDetailsElement>('details[data-lesson-anchor]'),
    );
    if (nodes.length === 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      let at = nodes.find((node) => node.open);
      for (const node of nodes) {
        if (node.getBoundingClientRect().top <= line) at = node;
      }
      setActiveLesson(at?.dataset.lessonAnchor ?? null);
    };
    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    nodes.forEach((node) => node.addEventListener('toggle', schedule));
    update();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      nodes.forEach((node) => node.removeEventListener('toggle', schedule));
      window.cancelAnimationFrame(frame);
    };
  }, [moduleId]);

  // A dashboard or shared link names a lesson in the hash; open and show it after render.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (!id.startsWith('lesson-')) return;
    const target = document.getElementById(id);
    if (!(target instanceof HTMLDetailsElement)) return;
    const lessonId = id.slice('lesson-'.length);
    setKeptOpen((previous) => {
      if (previous.has(lessonId)) return previous;
      const next = new Set(previous);
      next.add(lessonId);
      return next;
    });
    setActiveLesson(lessonId);
    target.open = true;
    target.scrollIntoView({ block: 'start' });
  }, [location.hash, moduleId]);

  const module = COURSE_MODULES.find((item) => item.id === moduleId);

  if (module === undefined) {
    return (
      <div className="stack">
        <h1>404</h1>
        <p>{lang === 'es' ? 'Ese módulo no existe.' : 'That module does not exist.'}</p>
        <Link className="button" to={`/${lang}/curriculum`}>
          {t('chapter.back')}
        </Link>
      </div>
    );
  }

  const state = deriveModuleStatus(record, module, COURSE_MODULES);
  const needed = missingPrerequisites(record, module);
  const lessons = lessonProgress(record, module);
  const done = new Set(record.modules[module.id]?.lessonsCompleted ?? []);
  const moduleAttempts = record.modules[module.id]?.attempts ?? [];
  const passedAssessment = moduleAttempts.some((attempt) => attempt.passed);
  const resetScope = chapterResetScope(
    modulesFor(record, COURSE_MODULES),
    CAPSTONES,
    module.id,
  );
  const resetDependents = [
    ...resetScope.modules.filter((id) => id !== module.id),
    ...resetScope.capstones,
  ];
  const hasResetProgress =
    resetScope.modules.some((id) => record.modules[id] !== undefined) ||
    resetScope.capstones.some((id) => record.capstones[id] !== undefined);
  const written = module.lessons.filter((lesson) => lesson.authored);
  const unwritten = module.lessons.length - written.length;
  const contents = written
    .map((lesson) => getLesson(lesson.id))
    .filter((lesson): lesson is LessonContent => lesson !== undefined);
  const railFoot = [
    lessons.required === 1
      ? t('chapter.progressOne', { done: lessons.done })
      : lessons.required > 0
        ? t('chapter.progress', { done: lessons.done, total: lessons.required })
        : null,
    unwritten > 0
      ? t(unwritten === 1 ? 'chapter.plannedOne' : 'chapter.planned', { count: unwritten })
      : null,
  ].filter((line): line is string => line !== null);

  function keepOpen(lessonId: string) {
    setKeptOpen((previous) => new Set(previous).add(lessonId));
  }

  function jumpTo(lessonId: string) {
    setActiveLesson(lessonId);
    keepOpen(lessonId);
    const target = document.getElementById(`lesson-${lessonId}`);
    if (target instanceof HTMLDetailsElement) target.open = true;
  }

  /** The offline build keeps its route in the URL hash, so a section link must not change it. */
  function jumpToPart(event: ReactMouseEvent, lessonId: string, anchor: string): void {
    event.preventDefault();
    jumpTo(lessonId);
    const target = document.getElementById(anchor);
    target?.scrollIntoView({ block: 'start' });
    target?.focus({ preventScroll: true });
  }

  function cancelReset(): void {
    setConfirmingReset(false);
  }

  function confirmReset(): void {
    if (resetBusy.current) return;
    resetBusy.current = true;
    queueMicrotask(() => {
      resetBusy.current = false;
    });
    const result = resetChapter(module!.id);
    setConfirmingReset(false);
    setResetNotice(
      result.ok
        ? { moduleId: module!.id, text: t('chapter.resetDone', { module: module!.id }), error: false }
        : { moduleId: module!.id, text: result.error, error: true },
    );
  }

  return (
    <article className="stack">
      <nav className="small">
        <Link to={`/${lang}/curriculum`}>{t('chapter.back')}</Link>
      </nav>

      <div className="chapter-layout">
        <header className="module-head">
          <h1>
            <span className="mono muted">{module.id}</span> {pick(module.title)}
          </h1>
          <p className="lead">{pick(module.summary)}</p>
          <div className="module-facts">
            <StatusBadge state={state} />
            <span>{pick(PHASE_TITLES[module.phase])}</span>
            <span>
              {t('curriculum.prerequisites')}:{' '}
              {module.prerequisites.join(', ') || t('curriculum.none')}
            </span>
          </div>
        </header>

        <aside className="lesson-rail" aria-label={t('chapter.lessonList')}>
          <p className="rail-title">{t('chapter.lessonList')}</p>
          <ul className="rail-list">
            {written.map((lesson) => {
              const isDone = done.has(lesson.id);
              const isActive = activeLesson === lesson.id;
              const content = isActive ? contents.find((item) => item.id === lesson.id) : undefined;
              const parts =
                content === undefined
                  ? []
                  : [
                      ...sectionAnchors(content).map((item) => ({
                        id: item.id,
                        text: pick(item.heading),
                      })),
                      { id: anchorOf(lesson.id, 'example'), text: t('chapter.example') },
                      { id: anchorOf(lesson.id, 'practice'), text: t('chapter.practice') },
                    ];
              return (
                <li key={lesson.id}>
                  <a
                      className={isActive ? 'rail-link rail-link-current' : 'rail-link'}
                      href={`#lesson-${lesson.id}`}
                      aria-current={isActive ? 'true' : undefined}
                      onClick={() => {
                        jumpTo(lesson.id);
                      }}
                    >
                      <span className="mono">{lesson.id}</span>
                      <span>{pick(lesson.title)}</span>
                      {isDone && <span className="tag tag-ok">{t('chapter.completed')}</span>}
                    </a>
                  {parts.length > 0 && (
                    <ul className="rail-parts">
                      {parts.map((part) => (
                        <li key={part.id}>
                          <a
                            href={`#${part.id}`}
                            onClick={(event) => {
                              jumpToPart(event, lesson.id, part.id);
                            }}
                          >
                            <InlineText text={part.text} />
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          {railFoot.length > 0 && (
            <p className="rail-progress">
              {railFoot.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
          )}
        </aside>

        <div className="chapter-body">
          {contents.length > 0 && needed.length > 0 && (
            <p className="banner">{t('chapter.prereqAdvice', { module: needed.join(', ') })}</p>
          )}
          {contents.length === 0 ? (
            <p className="banner">{t('chapter.roadmap')}</p>
          ) : (
            contents.map((content, contentIndex) => {
              const isDone = done.has(content.id);
              const defaultOpen = !isDone || keptOpen.has(content.id);
              const isOpen = toggled.get(content.id) ?? defaultOpen;
              const next = contents[contentIndex + 1];
              return (
                <details
                  className="lesson"
                  key={content.id}
                  id={`lesson-${content.id}`}
                  data-lesson-anchor={content.id}
                  open={isOpen}
                  onToggle={(event) => {
                    const open = event.currentTarget.open;
                    setToggled((previous) =>
                      previous.get(content.id) === open
                        ? previous
                        : new Map(previous).set(content.id, open),
                    );
                  }}
                >
                  <summary className="lesson-summary">
                    <div>
                      <h2>{pick(content.title)}</h2>
                      <p className="lesson-meta">
                        <span className="mono">{content.id}</span>
                        <span>
                          ·{' '}
                          {t('chapter.lessonCount', {
                            index: contentIndex + 1,
                            total: contents.length,
                          })}
                        </span>
                      </p>
                    </div>
                    <span className="lesson-toggle">
                      {isOpen ? t('chapter.hideLesson') : t('chapter.showLesson')}
                    </span>
                  </summary>

                  <div className="lesson-body">
                    <LessonBody content={content} />

                    <div className="lesson-actions">
                      {isDone ? (
                        <p className="done-line">✓ {t('chapter.completed')}</p>
                      ) : (
                        <button
                          type="button"
                          className="button"
                          aria-label={`${t('chapter.complete')}: ${pick(content.title)}`}
                          onClick={() => {
                            keepOpen(content.id);
                            markLesson(module.id, content.id);
                          }}
                        >
                          {t('chapter.complete')}
                        </button>
                      )}

                      {next !== undefined ? (
                        <a className="button button-ghost lesson-next" href={`#lesson-${next.id}`}>
                          {t('chapter.nextLesson')}: {next.id} →
                        </a>
                      ) : (
                        <Link className="button button-ghost" to={`/${lang}/curriculum`}>
                          {t('chapter.back')}
                        </Link>
                      )}
                    </div>
                  </div>
                </details>
              );
            })
          )}

          {state !== 'ROADMAP' && (
            <section className="assessment-entry">
              <h2>{t('assessment.title')}</h2>
              <p className="muted">{t('assessment.entry.body')}</p>
              <p className="small muted">
                {moduleAttempts.length === 0
                  ? t('assessment.entry.none')
                  : t('assessment.entry.count', { count: moduleAttempts.length })}
                {passedAssessment ? ` ${t('assessment.entry.passed')}` : ''}
              </p>
              <Link className="button button-ghost" to={`/${lang}/assessment/${module.id}`}>
                {t('assessment.entry.action')}
              </Link>
            </section>
          )}

          {state !== 'ROADMAP' && hasResetProgress && (
            <section className="assessment-entry">
              <h2>{t('chapter.resetTitle')}</h2>
              <p className="muted">{t('chapter.resetBody', { module: module.id })}</p>
              {confirmingReset ? (
                <div className="row-gap">
                  <p className="warn-text">{t('chapter.resetConfirm', { module: module.id })}</p>
                  {resetDependents.length === 0 ? (
                    <p className="small">{t('chapter.resetScopeNone')}</p>
                  ) : (
                    <div className="reset-scope">
                      <p className="small">
                        {resetDependents.length === 1
                          ? t('chapter.resetScopeOne')
                          : t('chapter.resetScope', { count: resetDependents.length })}
                      </p>
                      <details>
                        <summary>
                          {t('chapter.resetScopeShow', { count: resetDependents.length })}
                        </summary>
                        <ul className="reset-scope-list">
                          {resetDependents.map((id) => (
                            <li key={id} className="mono">
                              {id}
                            </li>
                          ))}
                        </ul>
                      </details>
                    </div>
                  )}
                  <button
                    ref={resetConfirm}
                    type="button"
                    className="button button-danger"
                    onClick={confirmReset}
                  >
                    {t('chapter.resetYes')}
                  </button>
                  <button type="button" className="button button-ghost" onClick={cancelReset}>
                    {t('chapter.resetNo')}
                  </button>
                </div>
              ) : (
                <button
                  ref={resetTrigger}
                  type="button"
                  className="button button-ghost"
                  onClick={() => {
                    setResetNotice(null);
                    setConfirmingReset(true);
                  }}
                >
                  {t('chapter.resetAction')}
                </button>
              )}
            </section>
          )}

          {resetNotice !== null && resetNotice.moduleId === module.id && (
            <p
              ref={resetNoticeRef}
              tabIndex={-1}
              className={resetNotice.error ? 'warn-text' : 'banner'}
              role={resetNotice.error ? 'alert' : 'status'}
            >
              {resetNotice.text}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
