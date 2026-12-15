import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CAPSTONES,
  COURSE_MODULES,
  COURSE_REVISION,
  PROGRESS_SCHEMA_VERSION,
  parseAppImport,
  validateImportedProgress,
} from '@ct/course-core';
import { useI18n, type Lang } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';
import { useCode } from '../state/CodeContext.tsx';
import { downloadExport } from '../storage/exportFile.ts';
import { ASSESSMENTS, BANK_ITEMS } from '../content/index.ts';
import { VersionPanel } from '../components/VersionPanel.tsx';

export function SettingsPage() {
  const { t, lang } = useI18n();
  const { record, durable, storageKind, importRecord, reset, setLanguage, setTheme } = useProgress();
  const { drafts, replaceAll } = useCode();
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const switchLanguage = (next: Lang): void => {
    setLanguage(next);
    navigate(`/${next}/settings`, { replace: true });
  };

  const onFile = async (file: File | undefined): Promise<void> => {
    if (file === undefined) return;
    const text = await file.text();
    const result = parseAppImport(text);
    if (!result.ok) {
      setMessage(result.error);
      if (fileInput.current !== null) fileInput.current.value = '';
      return;
    }
    const checked = validateImportedProgress(result.progress, {
      modules: COURSE_MODULES,
      assessments: [...ASSESSMENTS.values()],
      capstones: CAPSTONES,
      courseRevision: COURSE_REVISION,
      bankItemIds: [...BANK_ITEMS.keys()],
    });
    if (!checked.ok) {
      setMessage(checked.error);
      if (fileInput.current !== null) fileInput.current.value = '';
      return;
    }
    importRecord(checked.record);
    replaceAll(result.code);
    setMessage(t('settings.imported'));
    if (fileInput.current !== null) fileInput.current.value = '';
  };

  return (
    <div className="stack">
      <header className="page-head">
        <h1>{t('settings.title')}</h1>
      </header>

      <section className="settings-section">
        <h2>{t('settings.language')}</h2>
        <div className="row-gap">
          {(['en', 'es'] as const).map((code) => (
            <button
              key={code}
              type="button"
              className="button button-ghost"
              aria-pressed={lang === code}
              onClick={() => switchLanguage(code)}
            >
              {code === 'en' ? 'English' : 'Español'}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-section">
        <h2>{t('settings.theme')}</h2>
        <div className="row-gap">
          <button
            type="button"
            className="button button-ghost"
            aria-pressed={record.theme === 'dark'}
            onClick={() => setTheme('dark')}
          >
            {t('nav.theme.dark')}
          </button>
          <button
            type="button"
            className="button button-ghost"
            aria-pressed={record.theme === 'light'}
            onClick={() => setTheme('light')}
          >
            {t('nav.theme.light')}
          </button>
        </div>
      </section>

      <section className="settings-section">
        <h2>{t('settings.data')}</h2>
        <p className="muted">{t('settings.dataBody')}</p>
        <p className={`small ${durable ? 'muted' : 'warn-text'}`} role="status">
          {!durable
            ? t('settings.storageMemory')
            : t(storageKind === 'indexeddb' ? 'settings.storageIndexedDb' : 'settings.storageLocal')}
        </p>

        <div className="row-gap">
          <button
            type="button"
            className="button"
            onClick={() => {
              downloadExport(record, drafts);
              setMessage(t('settings.exported'));
            }}
          >
            {t('settings.export')}
          </button>

          <button type="button" className="button button-ghost" onClick={() => fileInput.current?.click()}>
            {t('settings.import')}
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(event) => {
              void onFile(event.target.files?.[0]);
            }}
          />
        </div>

        {message !== null && (
          <p
            className={
              message.startsWith('Progress file rejected') || message.includes('rejected')
                ? 'warn-text small'
                : 'small muted'
            }
            role="status"
          >
            {message}
          </p>
        )}

        <dl className="facts">
          <div>
            <dt>{t('settings.revision')}</dt>
            <dd className="mono">{record.courseRevision}</dd>
          </div>
          <div>
            <dt>{t('settings.schema')}</dt>
            <dd className="mono">v{PROGRESS_SCHEMA_VERSION}</dd>
          </div>
          <div>
            <dt>{lang === 'es' ? 'Última actualización' : 'Last update'}</dt>
            <dd className="mono">{record.updatedAt.slice(0, 19).replace('T', ' ')}</dd>
          </div>
        </dl>
      </section>

      <VersionPanel />

      <section className="settings-section danger-zone">
        <h2>{t('settings.reset')}</h2>
        {confirming ? (
          <div className="row-gap">
            <p className="warn-text">{t('settings.resetConfirm')}</p>
            <button
              type="button"
              className="button button-danger"
              onClick={() => {
                reset();
                setConfirming(false);
                setMessage(null);
              }}
            >
              {t('settings.resetYes')}
            </button>
            <button type="button" className="button button-ghost" onClick={() => setConfirming(false)}>
              {t('settings.resetNo')}
            </button>
          </div>
        ) : (
          <button type="button" className="button button-ghost" onClick={() => setConfirming(true)}>
            {t('settings.reset')}
          </button>
        )}
      </section>
    </div>
  );
}
