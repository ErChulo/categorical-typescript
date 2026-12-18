import { Link, useParams } from 'react-router-dom';
import { COURSE_MODULES, deriveModuleStatusFromMap } from '@ct/course-core';
import { getLesson } from '../content/index.ts';
import { readProgressMirror } from '../storage/progressStore.ts';
import { useI18n } from '../i18n/index.tsx';
import { LessonBody } from '../components/LessonBody.tsx';

/**
 * A labelled read-only preview of one authored lesson. It opens only while the lesson's module
 * is not LOCKED, so a locked lesson cannot be read through this route. It reads the
 * localStorage mirror and writes no progress, no draft and no database.
 */
export function PreviewPage() {
  const { lessonId } = useParams();
  const { t, lang, pick } = useI18n();
  const content = getLesson(lessonId);
  const module =
    content === undefined
      ? undefined
      : COURSE_MODULES.find((item) => item.id === content.moduleId);

  if (content === undefined || module === undefined) {
    return (
      <div className="stack">
        <h1>404</h1>
        <p>{lang === 'es' ? 'Esa lección no existe.' : 'That lesson does not exist.'}</p>
        <Link className="button" to={`/${lang}/curriculum`}>
          {t('preview.back')}
        </Link>
      </div>
    );
  }

  const state = deriveModuleStatusFromMap(
    readProgressMirror()?.modules ?? {},
    module,
    COURSE_MODULES,
  );

  if (state === 'LOCKED') {
    return (
      <article className="stack">
        <nav className="small">
          <Link to={`/${lang}/curriculum`}>{t('preview.back')}</Link>
        </nav>

        <h1>{t('preview.lockedTitle')}</h1>
        <p className="banner banner-warn" role="status">
          {t('preview.locked', { module: module.prerequisites[0] ?? '?' })}
        </p>
      </article>
    );
  }

  return (
    <article className="stack">
      <nav className="small">
        <Link to={`/${lang}/curriculum`}>{t('preview.back')}</Link>
      </nav>

      <p className="banner banner-warn" role="status">
        {t('preview.banner')}
      </p>

      <header className="module-head">
        <h1>
          <span className="mono muted">{content.id}</span> {pick(content.title)}
        </h1>
        <p className="lead">{t('preview.note')}</p>
      </header>

      <div className="lesson-body">
        <LessonBody content={content} sectionLevel={2} />
      </div>
    </article>
  );
}
