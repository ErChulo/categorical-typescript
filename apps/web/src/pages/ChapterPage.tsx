import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  COURSE_MODULES,
  PHASE_TITLES,
  deriveModuleStatus,
  lessonProgress,
  resolveSourceRefs,
  type LessonContent,
} from '@ct/course-core';
import { getLesson } from '../content/index.ts';
import { SOURCE_SOURCES } from '../content/sources.ts';
import { useI18n } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { WorkedExample } from '../components/WorkedExample.tsx';
import { CodeBlock } from '../highlight/CodeBlock.tsx';
import { ExerciseEditor } from '../highlight/ExerciseEditor.tsx';

export function ChapterPage() {
  const { moduleId } = useParams();
  const { t, lang, pick } = useI18n();
  const { record, markLesson } = useProgress();
  const [keptOpen, setKeptOpen] = useState<ReadonlySet<string>>(new Set());
  const [activeLesson, setActiveLesson] = useState<string | null>(null);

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
  const lessons = lessonProgress(record, module);
  const done = new Set(record.modules[module.id]?.lessonsCompleted ?? []);
  const moduleAttempts = record.modules[module.id]?.attempts ?? [];
  const passedAssessment = moduleAttempts.some((attempt) => attempt.passed);
  const written = module.lessons.filter((lesson) => lesson.authored);
  const unwritten = module.lessons.length - written.length;
  const contents = written
    .map((lesson) => getLesson(lesson.id))
    .filter((lesson): lesson is LessonContent => lesson !== undefined);
  const railFoot = [
    lessons.required > 0
      ? t('chapter.progress', { done: lessons.done, total: lessons.required })
      : null,
    unwritten > 0 ? t('chapter.planned', { count: unwritten }) : null,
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
            <span>
              {t('curriculum.baseline')}: {module.baseline.join(', ')}
            </span>
          </div>
        </header>

        <aside className="lesson-rail" aria-label={t('chapter.lessonList')}>
          <p className="rail-title">{t('chapter.lessonList')}</p>
          <ul className="rail-list">
            {written.map((lesson) => {
              const isDone = done.has(lesson.id);
              const isActive = activeLesson === lesson.id;
              return (
                <li key={lesson.id}>
                  {state !== 'LOCKED' ? (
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
                  ) : (
                    <span className="rail-plain">
                      <span className="mono">{lesson.id}</span> {pick(lesson.title)}
                    </span>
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
          {state === 'LOCKED' ? (
            <p className="banner banner-warn">
              {t('chapter.prereqLocked', { module: module.prerequisites[0] ?? '?' })}
            </p>
          ) : contents.length === 0 ? (
            <p className="banner">{t('curriculum.emptyLessons')}</p>
          ) : (
            contents.map((content, contentIndex) => {
              const isDone = done.has(content.id);
              const isOpen = !isDone || keptOpen.has(content.id);
              const next = contents[contentIndex + 1];
              const stepCount = content.example.steps.length;
              return (
                <details
                  className="lesson"
                  key={content.id}
                  id={`lesson-${content.id}`}
                  data-lesson-anchor={content.id}
                  open={isOpen}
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
                      {isDone ? t('chapter.showLesson') : t('chapter.hideLesson')}
                    </span>
                  </summary>

                  <div className="lesson-body">
                    <section className="lesson-section">
                      <h3>{t('chapter.objectives')}</h3>
                      <ul>
                        {content.objectives.map((objective, index) => (
                          <li key={index}>{pick(objective)}</li>
                        ))}
                      </ul>
                    </section>

                    {content.sections.map((section, sectionIndex) => (
                      <section className="lesson-section" key={sectionIndex}>
                        <h3>{pick(section.heading)}</h3>
                        {section.paragraphs.map((paragraph, index) => (
                          <p key={index}>{pick(paragraph)}</p>
                        ))}
                      </section>
                    ))}

                    <WorkedExample
                      heading={t('chapter.example')}
                      intro={pick(content.example.intro)}
                      note={`${t('chapter.fiction')} ${t('chapter.terminalNote')}`}
                      steps={content.example.steps.map((step) => ({
                        text: step.text,
                        language: step.language,
                        kind: step.kind,
                        comment: pick(step.comment),
                      }))}
                      notes={content.example.notes.map((note) => pick(note))}
                      countLabel={
                        stepCount === 1
                          ? t('chapter.exampleStep')
                          : t('chapter.exampleSteps', { count: stepCount })
                      }
                      copyLabel={t('chapter.copy')}
                      copiedLabel={t('chapter.copied')}
                    />

                    <section className="lesson-section">
                      <h3>{t('chapter.practice')}</h3>
                      <ol className="practice">
                        {content.practice.map((item, index) => (
                          <li key={index}>
                            <p>{pick(item.question)}</p>
                            <details>
                              <summary>{t('chapter.showAnswer')}<span className="sr-only">: {pick(item.question)}</span></summary>
                              <p className="muted">{pick(item.answer)}</p>
                              {item.code !== undefined && (
                                <CodeBlock
                                  text={item.code.text}
                                  language={item.code.language}
                                  kind={item.code.kind}
                                  className="answer-code"
                                />
                              )}
                            </details>
                          </li>
                        ))}
                      </ol>
                    </section>

                    {content.exercise !== undefined && (
                      <ExerciseEditor exercise={content.exercise} />
                    )}

                    {content.provenance.sourceRefs.length > 0 && (
                      <section className="lesson-section lesson-sources">
                        <h3>{t('chapter.sources')}</h3>
                        <p className="small muted">{t('chapter.sourcesNote')}</p>
                        <ul className="source-ref-list">
                          {resolveSourceRefs(
                            content.provenance.sourceRefs,
                            SOURCE_SOURCES,
                          ).map(({ sourceId, locator, supportedClaim, source }) => (
                            <li key={`${sourceId}|${locator}`}>
                              <p>{supportedClaim}</p>
                              {source === null ? (
                                <p className="warn-text small">
                                  {t('chapter.sourceMissing', { id: sourceId })}
                                </p>
                              ) : (
                                <>
                                  <p className="small muted">
                                    {source.publisher} · {source.title} · {source.section} (
                                    {source.version})
                                  </p>
                                  <p className="small">
                                    <Link to={`/${lang}/sources#source-${source.id}`}>
                                      {t('chapter.sourcePanel')}
                                    </Link>
                                    {' · '}
                                    <a
                                      href={source.url}
                                      target="_blank"
                                      rel="noreferrer noopener"
                                    >
                                      {t('sources.officialLink')}
                                    </a>
                                  </p>
                                </>
                              )}
                            </li>
                          ))}
                        </ul>
                        <p className="small muted">
                          {t('chapter.sourcesAdaptation')}:{' '}
                          {content.provenance.adaptationDescription}
                        </p>
                      </section>
                    )}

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

          {state !== 'LOCKED' && (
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
        </div>
      </div>
    </article>
  );
}
