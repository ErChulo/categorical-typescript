import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CAST_CASES,
  COMPOSITION_CAST_MODEL,
  EXCEL_DRAFT_MODULE,
  EXCEL_MODULES,
  EXCEL_PROFILES,
  castComposition,
  type ExcelProfile,
} from '@ct/course-core';
import { CodeBlock } from '../highlight/CodeBlock.tsx';
import { useI18n } from '../i18n/index.tsx';
import type { MessageKey } from '../i18n/en.ts';

const PROFILE_LABEL: Record<ExcelProfile, MessageKey> = {
  modern: 'excel.profile.modern',
  legacy: 'excel.profile.legacy',
  'office-scripts': 'excel.profile.scripts',
  vba: 'excel.profile.vba',
};

/**
 * XL04, the first casting slice. The page shows candidate text and independent values.
 * It does not run the artifact in Excel, and it stores no work.
 */
export function ExcelLessonPage() {
  const { moduleId } = useParams();
  const { t, lang, pick } = useI18n();
  const [profile, setProfile] = useState<ExcelProfile>('modern');
  const module = EXCEL_MODULES.find((item) => item.id === moduleId);

  if (module === undefined || module.id !== EXCEL_DRAFT_MODULE) {
    return (
      <div className="stack">
        <h1>{t('excel.missing')}</h1>
        <Link to={`/${lang}/excel`}>{t('excel.back')}</Link>
      </div>
    );
  }

  const result = castComposition(COMPOSITION_CAST_MODEL, profile);

  return (
    <div className="stack excel-lesson">
      <nav className="small">
        <Link to={`/${lang}/excel`}>{t('excel.back')}</Link>
      </nav>

      <header className="page-head">
        <p className="meta mono">{module.id}</p>
        <h1>{pick(module.title)}</h1>
        <p className="lead">{t('excel.lesson.lead')}</p>
      </header>

      <p className="banner banner-warn" role="status">
        {t('excel.lesson.notRun')}
      </p>

      <div className="excel-columns">
      <div className="stack">
      <section className="lesson-section">
        <h3>{t('excel.reference')}</h3>
        <CodeBlock
          text={
            'const f = (x: number): number => 2 * x;\n' +
            'const g = (x: number): number => x + 10;\n' +
            'const h = (x: number): number => g(f(x));'
          }
          language="typescript"
          kind="code"
        />
        <p className="small muted">{t('excel.referenceNote')}</p>
      </section>

      <section className="lesson-section">
        <h3>{t('excel.model')}</h3>
        <p className="mono">{t('excel.model.f')}</p>
        <p className="mono">{t('excel.model.g')}</p>
        <p className="mono">{t('excel.model.h')}</p>
        <p className="small muted">{t('excel.model.input')}</p>
      </section>

      <section className="lesson-section">
        <h3>{t('excel.target')}</h3>
        <div className="row-gap" role="group" aria-label={t('excel.target')}>
          {EXCEL_PROFILES.map((item) => (
            <button
              key={item}
              type="button"
              className="button button-ghost"
              aria-pressed={profile === item}
              onClick={() => {
                setProfile(item);
              }}
            >
              {t(PROFILE_LABEL[item])}
            </button>
          ))}
        </div>
        <p className="small muted">{t('excel.target.preview')}</p>

        {result.ok ? (
          <>
            <pre className="code-block excel-code">
              <code>{result.code}</code>
            </pre>
            <p className="small muted">{t('excel.lesson.candidate')}</p>
          </>
        ) : (
          <p className="warn-text" role="alert">
            {result.message}
          </p>
        )}
      </section>

      </div>
      <div className="stack">
      <section className="lesson-section">
        <h3>{t('excel.cases')}</h3>
        <p className="small muted">{t('excel.cases.note')}</p>
        <div className="table-scroll">
          <table className="rubric-table">
            <thead>
              <tr>
                <th scope="col">{t('excel.case.input')}</th>
                <th scope="col">{t('excel.case.expected')}</th>
                <th scope="col">{t('excel.case.check')}</th>
              </tr>
            </thead>
            <tbody>
              {CAST_CASES.map((item) => {
                const observed = COMPOSITION_CAST_MODEL.factor * item.input +
                  COMPOSITION_CAST_MODEL.offset;
                return (
                  <tr key={item.input}>
                    <td className="mono">{item.input}</td>
                    <td className="mono">{item.expected}</td>
                    <td>{observed === item.expected ? t('excel.case.agrees') : t('excel.case.differs')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="small muted">{t('excel.cases.independent')}</p>
      </section>

      <section className="lesson-section">
        <h3>{t('excel.limits')}</h3>
        <ul>
          <li>{t('excel.limits.execution')}</li>
          <li>{t('excel.limits.subset')}</li>
          <li>{t('excel.limits.core')}</li>
        </ul>
      </section>
      </div>
      </div>
    </div>
  );
}
