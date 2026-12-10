import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  COURSE_MODULES,
  PHASE_TITLES,
  deriveModuleStatus,
  lessonProgress,
  type LessonContent,
} from '@ct/course-core';
import { getLesson } from '../content/index.ts';
import { useI18n } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { WorkedExample } from '../components/WorkedExample.tsx';

export function ChapterPage() {
  const { moduleId } = useParams();
  const { t, lang, pick } = useI18n();
  const { record, markLesson } = useProgress();
  const [keptOpen, setKeptOpen] = useState<ReadonlySet<string>>(new Set());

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
  const contents = module.lessons
    .filter((lesson) => lesson.authored)
    .map((lesson) => getLesson(lesson.id))
    .filter((lesson): lesson is LessonContent => lesson !== undefined);

  function keepOpen(lessonId: string) {
    setKeptOpen((previous) => new Set(previous).add(lessonId));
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
            {module.lessons.map((lesson) => {
              const isDone = done.has(lesson.id);
              return (
                <li key={lesson.id}>
                  {lesson.authored && state !== 'LOCKED' ? (
                    <a className="rail-link" href={`#lesson-${lesson.id}`}>
                      <span className="mono">{lesson.id}</span>
                      <span>{pick(lesson.title)}</span>
                      {isDone && <span className="tag tag-ok">{t('chapter.completed')}</span>}
                    </a>
                  ) : (
                    <span className="rail-link-empty">
                      <span className="mono">{lesson.id}</span> {pick(lesson.title)}
                      {state !== 'LOCKED' && <span className="tag">{t('chapter.notAuthored')}</span>}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {lessons.required > 0 && (
            <p className="small muted rail-progress">
              {t('chapter.progress', { done: lessons.done, total: lessons.required })}
            </p>
          )}
        </aside>

        <div className="chapter-body">
          {state === 'LOCKED' ? (
            <p className="banner banner-warn">
              {t('chapter.prereqLocked', { module: module.prerequisites[0] ?? '?' })}
            </p>
          ) : (
            <>
              <p className="page-note">
                {t('chapter.fiction')} {t('chapter.terminalNote')}
              </p>

              {contents.length === 0 ? (
                <p className="banner">{t('curriculum.emptyLessons')}</p>
              ) : (
                contents.map((content, contentIndex) => {
                  const isDone = done.has(content.id);
                  const isOpen = !isDone || keptOpen.has(content.id);
                  const next = contents[contentIndex + 1];
                  return (
                    <details
                      className="lesson"
                      key={content.id}
                      id={`lesson-${content.id}`}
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
                            {isDone && <span>· {t('chapter.completed')}</span>}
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
                          steps={content.example.steps.map((step) => ({
                            command: step.command,
                            comment: pick(step.comment),
                          }))}
                          notes={content.example.notes.map((note) => pick(note))}
                        />

                        <section className="lesson-section">
                          <h3>{t('chapter.practice')}</h3>
                          <ol className="practice">
                            {content.practice.map((item, index) => (
                              <li key={index}>
                                <p>{pick(item.question)}</p>
                                <details>
                                  <summary>{t('chapter.showAnswer')}</summary>
                                  <p className="muted">{pick(item.answer)}</p>
                                </details>
                              </li>
                            ))}
                          </ol>
                        </section>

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
            </>
          )}
        </div>
      </div>
    </article>
  );
}
