import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type RefObject } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  COURSE_MODULES,
  PHASE_TITLES,
  deriveModuleStatus,
  lessonProgress,
  missingPrerequisites,
  nextModuleStep,
  type LessonContent,
} from '@ct/course-core';
import { getLesson } from '../content/index.ts';
import { useI18n } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';
import { PrerequisiteLinks } from '../components/PrerequisiteLinks.tsx';
import { LessonRecap } from '../components/LessonRecap.tsx';
import { ChapterReset } from '../components/ChapterReset.tsx';
import { NotFound } from '../components/NotFound.tsx';
import { InlineText } from '../components/InlineText.tsx';
import { lessonParts } from '../components/lessonForms.ts';
import { LessonBody } from '../components/LessonBody.tsx';
import { LessonSources } from '../components/LessonSources.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';

export function ChapterPage() {
  const { moduleId } = useParams();
  const location = useLocation();
  const { t, lang, pick } = useI18n();
  const { record, markLesson, unmarkLesson } = useProgress();
  const [keptOpen, setKeptOpen] = useState<ReadonlySet<string>>(new Set());
  const [toggled, setToggled] = useState<ReadonlyMap<string, boolean>>(new Map());
  const [activeLesson, setActiveLesson] = useState<string | null>(null);
  const [activePart, setActivePart] = useState<string | null>(null);
  const position = useRef<HTMLDetailsElement>(null);
  const [justMarked, setJustMarked] = useState<{ lessonId: string; done: boolean } | null>(null);
  const markFocus = useRef<HTMLElement>(null);

  // The button that the learner used leaves the page, so the focus moves to the new state.
  useEffect(() => {
    if (justMarked !== null) markFocus.current?.focus();
  }, [justMarked]);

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
      // The section at the reading line. Before the first one, the first one counts.
      const parts =
        at?.open === true
          ? Array.from(at.querySelectorAll(`h3[id^="${at.dataset.lessonAnchor}-"]`))
          : [];
      let part = parts[0];
      for (const heading of parts) {
        if (heading.getBoundingClientRect().top <= line) part = heading;
      }
      setActivePart(part?.id ?? null);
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
    // `#lesson-M08.L1` names a lesson, and `#M08.L1-3` names one section of it.
    const section = id.startsWith('lesson-') ? null : document.getElementById(id);
    const target =
      section === null ? document.getElementById(id) : section.closest('details[data-lesson-anchor]');
    if (!(target instanceof HTMLDetailsElement) || target.dataset.lessonAnchor === undefined) return;
    const lessonId = target.dataset.lessonAnchor;
    setKeptOpen((previous) => {
      if (previous.has(lessonId)) return previous;
      const next = new Set(previous);
      next.add(lessonId);
      return next;
    });
    setActiveLesson(lessonId);
    target.open = true;
    (section ?? target).scrollIntoView({ block: 'start' });
    section?.focus({ preventScroll: true });
  }, [location.hash, moduleId]);

  const module = COURSE_MODULES.find((item) => item.id === moduleId);

  if (module === undefined) {
    return <NotFound what="module" />;
  }

  const state = deriveModuleStatus(record, module, COURSE_MODULES);
  const needed = missingPrerequisites(record, module);
  const lessons = lessonProgress(record, module);
  const done = new Set(record.modules[module.id]?.lessonsCompleted ?? []);
  const moduleAttempts = record.modules[module.id]?.attempts ?? [];
  const passedAssessment = moduleAttempts.some((attempt) => attempt.passed);
  const assessmentNext =
    state !== 'PASSED' && needed.length === 0 && lessons.done >= lessons.required;
  const written = module.lessons.filter((lesson) => lesson.authored);
  const contents = written
    .map((lesson) => getLesson(lesson.id))
    .filter((lesson): lesson is LessonContent => lesson !== undefined);
  const railFoot =
    lessons.required === 1
      ? t('chapter.progressOne', { done: lessons.done })
      : lessons.required > 0
        ? t('chapter.progress', { done: lessons.done, total: lessons.required })
        : null;
  const nextModule = state === 'PASSED' ? nextModuleStep(record, COURSE_MODULES)?.module : undefined;

  const partsOf = (content: LessonContent) =>
    lessonParts(content).map(({ id, heading }) => ({
      id,
      text: typeof heading === 'string' ? t(heading) : pick(heading),
    }));
  // Before the first scroll event, the first lesson that is open is the position.
  const shownLesson = contents.find((content) =>
    activeLesson === null
      ? (toggled.get(content.id) ?? !done.has(content.id))
      : content.id === activeLesson && activePart !== null,
  );
  const shownParts = shownLesson === undefined ? [] : partsOf(shownLesson);
  const partIndex = Math.max(
    0,
    shownParts.findIndex((part) => part.id === activePart),
  );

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
              {module.prerequisites.length === 0 ? (
                t('curriculum.none')
              ) : (
                <PrerequisiteLinks ids={module.prerequisites} />
              )}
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
              const parts = content === undefined ? [] : partsOf(content);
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
                            aria-current={part.id === activePart ? 'location' : undefined}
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
          {railFoot !== null && <p className="rail-progress">{railFoot}</p>}
        </aside>

        <div className="chapter-body">
          {shownLesson !== undefined && (
            <details className="lesson-position" ref={position}>
              <summary>
                <span className="lesson-position-count">
                  {t('chapter.position', { index: partIndex + 1, total: shownParts.length })}
                </span>{' '}
                <span className="lesson-position-title">
                  <InlineText text={shownParts[partIndex]?.text ?? ''} />
                </span>
              </summary>
              <ol>
                {shownParts.map((part) => (
                  <li key={part.id}>
                    <a
                      href={`#${part.id}`}
                      aria-current={part.id === activePart ? 'location' : undefined}
                      onClick={(event) => {
                        if (position.current !== null) position.current.open = false;
                        jumpToPart(event, shownLesson.id, part.id);
                      }}
                    >
                      <InlineText text={part.text} />
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          )}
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

                    {isDone && (
                      <LessonRecap
                        content={content}
                        lessons={contents}
                        done={done}
                        fresh={justMarked?.lessonId === content.id && justMarked.done}
                        headingRef={
                          justMarked?.lessonId === content.id && justMarked.done
                            ? (markFocus as RefObject<HTMLHeadingElement>)
                            : undefined
                        }
                      />
                    )}

                    <div className="lesson-actions">
                      {isDone ? (
                        <>
                          <p className="done-line">{t('chapter.completed')}</p>
                          {record.modules[module.id]?.passedAt == null && (
                            <button
                              type="button"
                              className="text-button"
                              aria-label={`${t('chapter.incomplete')}: ${pick(content.title)}`}
                              onClick={() => {
                                keepOpen(content.id);
                                unmarkLesson(module.id, content.id);
                                setJustMarked({ lessonId: content.id, done: false });
                              }}
                            >
                              {t('chapter.incomplete')}
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          ref={
                            justMarked?.lessonId === content.id && !justMarked.done
                              ? (markFocus as RefObject<HTMLButtonElement>)
                              : undefined
                          }
                          type="button"
                          className="button"
                          aria-label={`${t('chapter.complete')}: ${pick(content.title)}`}
                          onClick={() => {
                            keepOpen(content.id);
                            markLesson(module.id, content.id);
                            setJustMarked({ lessonId: content.id, done: true });
                          }}
                        >
                          {t('chapter.complete')}
                        </button>
                      )}

                      {next !== undefined ? (
                        <a className="button button-ghost lesson-next" href={`#lesson-${next.id}`}>
                          {t('chapter.nextLesson')}: {next.id} →
                        </a>
                      ) : state === 'PASSED' && nextModule !== undefined ? (
                        <Link className="button" to={`/${lang}/chapter/${nextModule.id}`}>
                          {t('assessment.nextModule', { module: nextModule.id })}
                        </Link>
                      ) : state !== 'PASSED' && needed.length === 0 ? (
                        <Link
                          className={assessmentNext ? 'button' : 'button button-ghost'}
                          to={`/${lang}/assessment/${module.id}`}
                        >
                          {t('chapter.takeAssessment', { module: module.id })}
                        </Link>
                      ) : (
                        <Link className="button button-ghost" to={`/${lang}/curriculum`}>
                          {t('chapter.back')}
                        </Link>
                      )}
                    </div>

                    <LessonSources content={content} />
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
              <Link
                className={assessmentNext ? 'button' : 'button button-ghost'}
                to={`/${lang}/assessment/${module.id}`}
              >
                {t('assessment.entry.action')}
              </Link>
            </section>
          )}

          <ChapterReset module={module} offer={state !== 'ROADMAP'} />
        </div>
      </div>
    </article>
  );
}
