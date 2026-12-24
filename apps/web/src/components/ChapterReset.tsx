import { useEffect, useRef, useState } from 'react';
import {
  CAPSTONES,
  COURSE_MODULES,
  chapterResetScope,
  modulesFor,
  type CourseModule,
} from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';

/**
 * The chapter reset with its scope and its question. The chapter page shows it at the end; the
 * assessment page shows it when no attempts are left. The result notice stays after the offer goes.
 */
export function ChapterReset({
  module,
  offer,
}: {
  readonly module: CourseModule;
  readonly offer: boolean;
}) {
  const { t } = useI18n();
  const { record, resetChapter } = useProgress();
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState<{
    readonly moduleId: string;
    readonly text: string;
    readonly error: boolean;
  } | null>(null);
  const busy = useRef(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const confirmButton = useRef<HTMLButtonElement>(null);
  const noticeRef = useRef<HTMLParagraphElement>(null);
  const focusReturn = useRef(false);

  useEffect(() => {
    if (confirming) {
      confirmButton.current?.focus();
      focusReturn.current = true;
      return;
    }
    if (!focusReturn.current) return;
    focusReturn.current = false;
    // A successful reset removes the trigger; the result notice takes focus instead.
    if (trigger.current !== null) trigger.current.focus();
    else noticeRef.current?.focus();
  }, [confirming]);

  useEffect(() => {
    if (!confirming) return;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setConfirming(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [confirming]);

  const scope = chapterResetScope(modulesFor(record, COURSE_MODULES), CAPSTONES, module.id);
  const dependents = [...scope.modules.filter((id) => id !== module.id), ...scope.capstones];
  const hasProgress =
    scope.modules.some((id) => record.modules[id] !== undefined) ||
    scope.capstones.some((id) => record.capstones[id] !== undefined);

  function confirmReset(): void {
    if (busy.current) return;
    busy.current = true;
    queueMicrotask(() => {
      busy.current = false;
    });
    const result = resetChapter(module.id);
    setConfirming(false);
    setNotice(
      result.ok
        ? { moduleId: module.id, text: t('chapter.resetDone', { module: module.id }), error: false }
        : { moduleId: module.id, text: result.error, error: true },
    );
  }

  return (
    <>
      {offer && hasProgress && (
        <section className="assessment-entry">
          <h2>{t('chapter.resetTitle')}</h2>
          <p className="muted">{t('chapter.resetBody', { module: module.id })}</p>
          {confirming ? (
            <div className="row-gap">
              <p className="warn-text">{t('chapter.resetConfirm', { module: module.id })}</p>
              {dependents.length === 0 ? (
                <p className="small">{t('chapter.resetScopeNone')}</p>
              ) : (
                <div className="reset-scope">
                  <p className="small">
                    {dependents.length === 1
                      ? t('chapter.resetScopeOne')
                      : t('chapter.resetScope', { count: dependents.length })}
                  </p>
                  <details>
                    <summary>{t('chapter.resetScopeShow', { count: dependents.length })}</summary>
                    <ul className="reset-scope-list">
                      {dependents.map((id) => (
                        <li key={id} className="mono">
                          {id}
                        </li>
                      ))}
                    </ul>
                  </details>
                </div>
              )}
              <button
                ref={confirmButton}
                type="button"
                className="button button-danger"
                onClick={confirmReset}
              >
                {t('chapter.resetYes')}
              </button>
              <button
                type="button"
                className="button button-ghost"
                onClick={() => setConfirming(false)}
              >
                {t('chapter.resetNo')}
              </button>
            </div>
          ) : (
            <button
              ref={trigger}
              type="button"
              className="button button-ghost"
              onClick={() => {
                setNotice(null);
                setConfirming(true);
              }}
            >
              {t('chapter.resetAction')}
            </button>
          )}
        </section>
      )}

      {notice !== null && notice.moduleId === module.id && (
        <p
          ref={noticeRef}
          tabIndex={-1}
          className={notice.error ? 'warn-text' : 'banner'}
          role={notice.error ? 'alert' : 'status'}
        >
          {notice.text}
        </p>
      )}
    </>
  );
}
