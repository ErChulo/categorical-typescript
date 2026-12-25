import { Link } from 'react-router-dom';
import { CAPSTONES, capstoneMissingPrerequisites } from '@ct/course-core';
import { getCapstoneAssessment } from '../content/graded.ts';
import { useI18n } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';
import { PrerequisiteText } from './PrerequisiteLinks.tsx';
import { StatusBadge } from './StatusBadge.tsx';

/**
 * Capstone cards for the dashboard and curriculum. A locked capstone names the prerequisites
 * it still needs and links to its brief; an unlocked one opens the workspace.
 */
export function CapstoneList() {
  const { t, lang, pick } = useI18n();
  const { record } = useProgress();

  return (
    <ul className="module-list capstone-list">
      {CAPSTONES.map((capstone) => {
        const passed = record.capstones[capstone.id]?.passedAt != null;
        const missing = capstoneMissingPrerequisites(record, capstone);
        const locked = missing.length > 0;
        const reviewStatus = getCapstoneAssessment(capstone.id)?.status ?? 'draft';
        return (
          <li key={capstone.id} className={locked ? 'module-card-locked' : undefined}>
            <div className="module-row">
              <div>
                <h3 className="module-title">
                  <span className="mono">{capstone.id}</span> {pick(capstone.title)}
                </h3>
                <p className="meta">
                  {capstone.required ? t('capstone.required') : t('capstone.optional')} ·{' '}
                  {t(`capstone.status.${reviewStatus}` as const)}
                </p>
                {locked && (
                  <p className="small muted">
                    <PrerequisiteText text={t('capstone.lockedHint')} ids={missing} />
                  </p>
                )}
              </div>
              <div className="module-actions">
                {passed ? <StatusBadge state="PASSED" /> : null}
                {locked ? <StatusBadge state="LOCKED" /> : null}
                <Link
                  className={locked ? 'button button-small button-ghost' : 'button button-small'}
                  to={`/${lang}/capstone/${capstone.id}`}
                >
                  {locked ? t('capstone.readBrief') : t('capstone.open')}
                  <span className="sr-only"> {capstone.id}</span>
                </Link>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
