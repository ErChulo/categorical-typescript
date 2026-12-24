import { Link, useParams } from 'react-router-dom';
import { getLesson } from '../content/index.ts';
import { useI18n } from '../i18n/index.tsx';
import { LessonBody } from '../components/LessonBody.tsx';
import { LessonSources } from '../components/LessonSources.tsx';

/**
 * A labelled read-only preview of one authored lesson. It writes no progress, no draft and no
 * database.
 */
export function PreviewPage() {
  const { lessonId } = useParams();
  const { t, lang, pick } = useI18n();
  const content = getLesson(lessonId);

  if (content === undefined) {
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
        <p>
          <Link to={`/${lang}/chapter/${content.moduleId}#lesson-${content.id}`}>
            {t('preview.openModule')}
          </Link>
        </p>
      </header>

      <div className="lesson-body">
        <LessonBody content={content} sectionLevel={2} />
        <LessonSources content={content} />
      </div>
    </article>
  );
}
