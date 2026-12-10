import type { VersionStatus } from '@ct/course-core';
import type { MessageKey } from '../i18n/en.ts';
import { useI18n } from '../i18n/index.tsx';
import { VERSION, currentVersionStatus } from '../version.ts';

const STATUS_KEY: Readonly<Record<VersionStatus, MessageKey>> = {
  UP_TO_DATE: 'version.status.UP_TO_DATE',
  UPDATE_AVAILABLE: 'version.status.UPDATE_AVAILABLE',
  VERIFICATION_REQUIRED: 'version.status.VERIFICATION_REQUIRED',
  OFFLINE: 'version.status.OFFLINE',
  MISMATCH: 'version.status.MISMATCH',
};

const CHANGELOG_URL = 'https://github.com/ErChulo/categorical-typescript/blob/main/CHANGELOG.md';

/** Version information panel. The learner reads it; a maintainer runs the checks. */
export function VersionPanel() {
  const { t } = useI18n();
  const status = currentVersionStatus(new Date().toISOString());
  const neverVerified = VERSION.verifiedAt.startsWith('1970-');

  return (
    <section className="settings-section">
      <h2>{t('version.section')}</h2>
      <p className="muted">{t('version.lead')}</p>

      <p className={`version-status version-status-${status.toLowerCase()}`} role="status">
        {t(STATUS_KEY[status])}
      </p>

      <dl className="facts">
        <div>
          <dt>{t('version.application')}</dt>
          <dd className="mono">{VERSION.applicationVersion}</dd>
        </div>
        <div>
          <dt>{t('version.curriculum')}</dt>
          <dd className="mono">{VERSION.curriculumVersion}</dd>
        </div>
        <div>
          <dt>{t('version.target')}</dt>
          <dd className="mono">{VERSION.targetVersion}</dd>
        </div>
        <div>
          <dt>{t('version.compiler')}</dt>
          <dd className="mono">{VERSION.compilerVersion}</dd>
        </div>
        <div>
          <dt>{t('version.latest')}</dt>
          <dd className="mono">{VERSION.latestKnownVersion}</dd>
        </div>
        <div>
          <dt>{t('version.verified')}</dt>
          <dd className="mono">
            {neverVerified ? t('version.notVerified') : VERSION.verifiedAt.slice(0, 10)}
          </dd>
        </div>
        <div>
          <dt>{t('version.node')}</dt>
          <dd className="mono">{VERSION.nodeVersion}</dd>
        </div>
        <div>
          <dt>{t('version.ecma')}</dt>
          <dd className="mono">{VERSION.ecmaTarget}</dd>
        </div>
      </dl>

      <p className="small version-links">
        <a href={VERSION.releaseNotesUrl} target="_blank" rel="noreferrer noopener">
          {t('version.releaseNotes')}
        </a>
        {' · '}
        <a href={CHANGELOG_URL} target="_blank" rel="noreferrer noopener">
          {t('version.changelog')}
        </a>
        {' · '}
        <a
          href={`https://github.com/ErChulo/categorical-typescript/blob/main/${VERSION.featuresFile}`}
          target="_blank"
          rel="noreferrer noopener"
        >
          {t('version.features')}
        </a>
      </p>
    </section>
  );
}
