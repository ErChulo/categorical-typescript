import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/index.tsx';

/**
 * Blocking screen for a rejected stored progress record (OI-027). The rejected text stays in
 * storage until the learner downloads it and explicitly confirms a fresh start. No save runs
 * while this screen is open.
 */
export function ProgressRecovery({
  warning,
  busy,
  onDownload,
  onStartFresh,
}: {
  readonly warning: string;
  readonly busy: boolean;
  readonly onDownload: () => void;
  readonly onStartFresh: () => void;
}) {
  const { t } = useI18n();
  const [downloaded, setDownloaded] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);
  const focusReturn = useRef(false);

  useEffect(() => {
    if (confirming) {
      confirm.current?.focus();
      focusReturn.current = true;
      return;
    }
    if (!focusReturn.current) return;
    focusReturn.current = false;
    trigger.current?.focus();
  }, [confirming]);

  useEffect(() => {
    if (!confirming) return;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setConfirming(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [confirming]);

  return (
    <div className="recovery-page">
      <main id="main" tabIndex={-1} className="recovery-card stack">
        <h1>{t('recovery.title')}</h1>
        <p className="banner banner-warn" role="alert">
          <strong>{t('recovery.detailLabel')}:</strong> {warning}
        </p>
        <p>{t('recovery.body')}</p>
        <div className="row-gap">
          <button
            type="button"
            className="button"
            disabled={busy}
            onClick={() => {
              onDownload();
              setDownloaded(true);
            }}
          >
            {t('recovery.download')}
          </button>
          {!confirming && (
            <button
              ref={trigger}
              type="button"
              className="button button-ghost"
              disabled={busy}
              onClick={() => {
                setConfirming(true);
              }}
            >
              {t('recovery.startFresh')}
            </button>
          )}
        </div>
        {downloaded && (
          <p className="small muted" role="status">
            {t('recovery.downloaded')}
          </p>
        )}
        {confirming && (
          <div className="stack">
            <p className="warn-text">{t('recovery.confirmBody')}</p>
            <div className="row-gap">
              <button
                ref={confirm}
                type="button"
                className="button button-danger"
                disabled={busy}
                onClick={onStartFresh}
              >
                {t('recovery.confirm')}
              </button>
              <button
                type="button"
                className="button button-ghost"
                disabled={busy}
                onClick={() => {
                  setConfirming(false);
                }}
              >
                {t('recovery.cancel')}
              </button>
            </div>
          </div>
        )}
        {busy && (
          <p className="small muted" role="status">
            {t('recovery.working')}
          </p>
        )}
      </main>
    </div>
  );
}
