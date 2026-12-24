import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/index.tsx';

/** An address that names nothing. The heading says what is missing, and one button leads back. */
export function NotFound({ what }: { what: 'page' | 'module' | 'lesson' | 'capstone' }) {
  const { t, lang } = useI18n();
  return (
    <div className="stack not-found">
      <h1>{t(`notFound.${what}`)}</h1>
      <p className="lead">{t('notFound.body')}</p>
      <Link className="button" to={`/${lang}/curriculum`}>
        {t('chapter.back')}
      </Link>
    </div>
  );
}
