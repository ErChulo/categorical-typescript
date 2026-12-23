import { Link } from 'react-router-dom';
import {
  COURSE_MODULES,
  PHASE_TITLES,
  deriveModuleStatus,
  lessonProgress,
  missingPrerequisites,
  type PhaseId,
  type ProgressState,
} from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { CapstoneList } from '../components/CapstoneList.tsx';

const PHASES: readonly PhaseId[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export function CurriculumPage() {
  const { t, lang, pick } = useI18n();
  const { record } = useProgress();

  return (
    <div className="stack">
      <header className="page-head">
        <h1>{t('curriculum.title')}</h1>
        <p className="lead">{t('curriculum.lead')}</p>
      </header>

      {PHASES.map((phase) => {
        const modules = COURSE_MODULES.filter((module) => module.phase === phase);
        if (modules.length === 0) return null;
        return (
          <section key={phase} className="phase">
            <h2 className="phase-title">{pick(PHASE_TITLES[phase])}</h2>
            <ul className="module-list">
              {modules.map((module) => {
                const state: ProgressState = deriveModuleStatus(record, module, COURSE_MODULES);
                const lessons = lessonProgress(record, module);
                const planned = state === 'ROADMAP';
                const needed = missingPrerequisites(record, module);
                return (
                  <li key={module.id} className={planned ? 'module-card-locked' : undefined}>
                    <div className="module-row">
                      <div>
                        <h3 className="module-title">
                          <span className="mono">{module.id}</span> {pick(module.title)}
                        </h3>
                        <p className="muted small">{pick(module.summary)}</p>
                        <p className="meta">
                          {module.lessons.length > 0
                            ? `${t(
                                module.lessons.length === 1
                                  ? 'curriculum.lessonOne'
                                  : 'curriculum.lessons',
                                { count: module.lessons.length },
                              )} · ${
                                lessons.required === 1
                                  ? t('curriculum.authoredOne')
                                  : t('curriculum.authored', { count: lessons.required })
                              }`
                            : t('curriculum.emptyLessons')}
                        </p>
                        {!planned && needed.length > 0 && (
                          <p className="meta">{t('curriculum.advice', { module: needed.join(', ') })}</p>
                        )}
                        <p className="meta">
                          {t('curriculum.baseline')}: {module.baseline.join(', ')}
                        </p>
                      </div>
                      <div className="module-actions">
                        <StatusBadge state={state} />
                        {planned ? null : (
                          <Link className="button button-small" to={`/${lang}/chapter/${module.id}`}>
                            {lang === 'es' ? 'Abrir' : 'Open'}
                          </Link>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <section className="phase">
        <h2 className="phase-title">{t('curriculum.capstones')}</h2>
        <CapstoneList />
      </section>
    </div>
  );
}
