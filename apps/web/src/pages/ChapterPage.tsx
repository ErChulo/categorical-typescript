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

export function ChapterPage() {
  const { moduleId } = useParams();
  const { t, lang, pick } = useI18n();
  const { record, markLesson } = useProgress();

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

  return (
    <article className="stack">
      <nav className="breadcrumb small">
        <Link to={`/${lang}/curriculum`}>{t('chapter.back')}</Link>
      </nav>

      <header className="page-head">
        <p className="eyebrow">{pick(PHASE_TITLES[module.phase])}</p>
        <h1>
          <span className="mono muted">{module.id}</span> {pick(module.title)}
        </h1>
        <p className="lead">{pick(module.summary)}</p>
        <div className="row-gap">
          <StatusBadge state={state} />
          <span className="small muted">
            {t('curriculum.prerequisites')}: {module.prerequisites.join(', ') || t('curriculum.none')}
          </span>
          <span className="small muted">
            {t('curriculum.baseline')}: {module.baseline.join(', ')}
          </span>
        </div>
      </header>

      {state === 'LOCKED' ? (
        <p className="banner banner-warn">
          {t('chapter.prereqLocked', { module: module.prerequisites[0] ?? '?' })}
        </p>
      ) : (
        <>
          <section className="panel">
            <h2>{t('chapter.lessonList')}</h2>
            <ul className="lesson-list">
              {module.lessons.map((lesson) => {
                const isDone = done.has(lesson.id);
                return (
                  <li key={lesson.id}>
                    {lesson.authored ? (
                      <a className="mono" href={`#lesson-${lesson.id}`}>
                        {lesson.id}
                      </a>
                    ) : (
                      <span className="mono muted">{lesson.id}</span>
                    )}
                    <span className={lesson.authored ? '' : 'muted'}>{pick(lesson.title)}</span>
                    {!lesson.authored && <span className="tag">{t('chapter.notAuthored')}</span>}
                    {lesson.authored && isDone && <span className="tag tag-ok">{t('chapter.completed')}</span>}
                  </li>
                );
              })}
            </ul>
            {lessons.required > 0 && (
              <p className="small muted">
                {lessons.done} / {lessons.required}
              </p>
            )}
          </section>

          {contents.length === 0 ? (
            <p className="banner">{t('curriculum.emptyLessons')}</p>
          ) : (
            contents.map((content) => (
              <article
                className="stack"
                key={content.id}
                id={`lesson-${content.id}`}
                aria-labelledby={`heading-${content.id}`}
              >
                <section className="panel">
                  <h2 id={`heading-${content.id}`}>
                    <span className="mono muted">{content.id}</span> {pick(content.title)}
                  </h2>
                  <h3 className="section-heading">{t('chapter.objectives')}</h3>
                  <ul>
                    {content.objectives.map((objective, index) => (
                      <li key={index}>{pick(objective)}</li>
                    ))}
                  </ul>
                </section>

                {content.sections.map((section, sectionIndex) => (
                  <section className="panel prose" key={sectionIndex}>
                    <h3 className="section-heading">{pick(section.heading)}</h3>
                    {section.paragraphs.map((paragraph, index) => (
                      <p key={index}>{pick(paragraph)}</p>
                    ))}
                  </section>
                ))}

                <section className="panel">
                  <h3 className="section-heading">{t('chapter.example')}</h3>
                  <p>{pick(content.example.intro)}</p>
                  <p className="banner small">{t('chapter.terminalNote')}</p>
                  <ol className="steps">
                    {content.example.steps.map((step, index) => (
                      <li key={index}>
                        <pre className="code-block">
                          <code>{step.command}</code>
                        </pre>
                        <p className="small muted">{pick(step.comment)}</p>
                      </li>
                    ))}
                  </ol>
                  {content.example.notes.length > 0 && (
                    <ul>
                      {content.example.notes.map((note, index) => (
                        <li key={index}>{pick(note)}</li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="panel">
                  <h3 className="section-heading">{t('chapter.practice')}</h3>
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

                <section className="panel panel-action">
                  <p className="small muted">{t('chapter.fiction')}</p>
                  {done.has(content.id) ? (
                    <p className="done-line">✓ {t('chapter.completed')}</p>
                  ) : (
                    <button
                      type="button"
                      className="button"
                      onClick={() => markLesson(module.id, content.id)}
                    >
                      {t('chapter.complete')}
                    </button>
                  )}
                </section>
              </article>
            ))
          )}
        </>
      )}
    </article>
  );
}
