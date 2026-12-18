import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PROGRESS_SCHEMA_VERSION,
  parseAppImport,
  validateImportedProgress,
} from '@ct/course-core';
import { useI18n, type Lang } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';
import { useCode } from '../state/CodeContext.tsx';
import { downloadExport } from '../storage/exportFile.ts';
import { PROGRESS_VALIDATION_CONTEXT } from '../content/progressContext.ts';
import { VersionPanel } from '../components/VersionPanel.tsx';
import { formatLocalDateTime } from '../format/date.ts';

export function SettingsPage() {
  const { t, lang } = useI18n();
  const { record, durable, storageKind, importRecord, restartCourse, setLanguage, setTheme } =
    useProgress();
  const { drafts, replaceAll } = useCode();
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const restartBusy = useRef(false);
  const restartTrigger = useRef<HTMLButtonElement>(null);
  const restartConfirm = useRef<HTMLButtonElement>(null);
  const focusReturn = useRef(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [restartNotice, setRestartNotice] = useState<{
    readonly text: string;
    readonly error: boolean;
  } | null>(null);

  useEffect(() => {
    if (confirming) {
      restartConfirm.current?.focus();
      focusReturn.current = true;
      return;
    }
    if (!focusReturn.current) return;
    focusReturn.current = false;
    restartTrigger.current?.focus();
  }, [confirming]);

  useEffect(() => {
    if (!confirming) return;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setConfirming(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [confirming]);

  const cancelRestart = (): void => {
    setConfirming(false);
  };

  const confirmRestart = (): void => {
    if (restartBusy.current) return;
    restartBusy.current = true;
    queueMicrotask(() => {
      restartBusy.current = false;
    });
    const result = restartCourse();
    setConfirming(false);
    if (result.ok) {
      setMessage(null);
      setRestartNotice({
        text: t('settings.restarted', { run: result.record.activeRunId ?? '' }),
        error: false,
      });
    } else {
      setRestartNotice({ text: result.error, error: true });
    }
  };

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
    const checked = validateImportedProgress(result.progress, PROGRESS_VALIDATION_CONTEXT);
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
            aria-label={t('settings.import')}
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
            <dt>{t('settings.lastUpdate')}</dt>
            <dd className="mono">{formatLocalDateTime(record.updatedAt, lang)}</dd>
          </div>
        </dl>
      </section>

      <VersionPanel />

      <section className="settings-section danger-zone">
        <h2>{t('settings.restart')}</h2>
        <p className="muted">{t('settings.restartBody')}</p>
        {confirming ? (
          <div className="row-gap">
            <p className="warn-text">
              {record.activeRunId === null
                ? t('settings.restartConfirmNoRun')
                : t('settings.restartConfirm', { run: record.activeRunId })}
            </p>
            <button
              ref={restartConfirm}
              type="button"
              className="button button-danger"
              onClick={confirmRestart}
            >
              {t('settings.restartYes')}
            </button>
            <button type="button" className="button button-ghost" onClick={cancelRestart}>
              {t('settings.restartNo')}
            </button>
          </div>
        ) : (
          <button
            ref={restartTrigger}
            type="button"
            className="button button-ghost"
            onClick={() => {
              setRestartNotice(null);
              setConfirming(true);
            }}
          >
            {t('settings.restart')}
          </button>
        )}
        {restartNotice !== null && (
          <p
            className={restartNotice.error ? 'warn-text small' : 'small muted'}
            role={restartNotice.error ? 'alert' : 'status'}
          >
            {restartNotice.text}
          </p>
        )}
      </section>
    </div>
  );
}
