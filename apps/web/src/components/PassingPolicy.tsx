import { Link } from 'react-router-dom';
import {
  COURSE_MODULES,
  eligibility,
  passingPolicy,
  requiredCapstones,
  type EligibilityItemId,
  type ProgressRecord,
} from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';

/**
 * The passing policy and the eligibility checklist (AMD-013 §2.1).
 *
 * Every number comes from the core policy module, which reads the grading constants and the
 * curriculum. The checklist is the one completion rule, shown as met and outstanding items, so
 * the screen cannot promise a pass the engine would refuse.
 */
export function PassingPolicy({ record }: { record: ProgressRecord }) {
  const { t, lang } = useI18n();
  const policy = passingPolicy();
  const check = eligibility(record);
  const required = requiredCapstones().length;
  // "Met" must not praise work that nobody did. These items show only when there is work to do.
  const rows = check.items.filter(
    (item) => item.id === 'assessments' || item.id === 'capstones' || !item.met,
  );

  const count = (id: EligibilityItemId, total: number): string => {
    const item = check.items.find((entry) => entry.id === id);
    const done = total - (item?.outstanding.length ?? 0);
    return t('policy.count', { done, total });
  };

  const openText = (id: EligibilityItemId, outstanding: number): string =>
    outstanding === 1
      ? t(`policy.openOne.${id}` as const)
      : t(`policy.open.${id}` as const, { count: outstanding });

  return (
    <section className="policy" aria-labelledby="policy-title">
      <h2 id="policy-title">{t('policy.title')}</h2>
      <p className="muted small">{t('policy.lead')}</p>

      <ul className="policy-rules">
        <li>{t('policy.rule.score')}</li>
        <li>
          {t('policy.rule.all', {
            modules: policy.moduleCount,
            capstones: policy.requiredCapstoneCount,
          })}
        </li>
        <li>{t('policy.rule.critical')}</li>
        <li>{t('policy.rule.evidence')}</li>
        <li>{t('policy.rule.excel')}</li>
      </ul>

      <h3>{t('policy.check.title')}</h3>
      <p className={check.eligible ? 'policy-state policy-met' : 'policy-state policy-open'} role="status">
        {check.eligible ? t('policy.check.eligible') : t('policy.check.pending')}
      </p>

      <ul className="policy-check">
        {rows.map((item) => (
          <li key={item.id}>
            <span className={`tag ${item.met ? 'tag-ok' : 'tag-warn'}`}>
              {item.met ? t('policy.met') : t('policy.outstanding')}
            </span>{' '}
            <span>{t(`policy.item.${item.id}` as const)}</span>{' '}
            {item.id === 'assessments' && (
              <span className="mono small">{count('assessments', policy.moduleCount)}</span>
            )}
            {item.id === 'capstones' && (
              <span className="mono small">{count('capstones', required)}</span>
            )}
            {item.outstanding.length > 0 && (
              <span className="small block muted">
                {openText(item.id, item.outstanding.length)}
              </span>
            )}
          </li>
        ))}
      </ul>

      <p className="small muted">{t('policy.check.note')}</p>

      <Link className="small link-line" to={`/${lang}/curriculum`}>
        {t('policy.check.link')}
      </Link>
    </section>
  );
}
