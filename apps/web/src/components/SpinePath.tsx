import { COURSE_MODULES, SPINE, SPINE_SETUP } from '@ct/course-core';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/index.tsx';

/** The functional-modeling path of ADR 0032: one question, then the lessons that answer it. */
export function SpinePath() {
  const { t, lang, pick } = useI18n();
  return (
    <section className="phase">
      <h2 className="phase-title">{t('spine.title')}</h2>
      <p className="muted">{t('spine.lead', { modules: `${SPINE_SETUP[0]} – ${SPINE_SETUP.at(-1)}` })}</p>
      <ol className="module-list">
        {SPINE.map((step) => (
          <li key={step.id}>
            <h3 className="module-title">
              <span className="mono">{step.id}</span> {pick(step.question)}
            </h3>
            <p className="meta">
              {step.moduleIds
                .flatMap((id) => COURSE_MODULES.find((module) => module.id === id)!.lessons)
                .filter((lesson) => lesson.authored)
                .map((lesson, index) => (
                  <span key={lesson.id}>
                    {index > 0 && ' · '}
                    <Link
                      className="mono"
                      title={pick(lesson.title)}
                      to={`/${lang}/chapter/${lesson.id.split('.')[0]}#lesson-${lesson.id}`}
                    >
                      {lesson.id}
                    </Link>
                  </span>
                ))}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
