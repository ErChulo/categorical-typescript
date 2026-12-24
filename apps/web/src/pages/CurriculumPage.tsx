import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  COURSE_MODULES,
  PHASE_OUTCOMES,
  PHASE_TITLES,
  deriveModuleStatus,
  lessonProgress,
  missingPrerequisites,
  nextModuleStep,
  type PhaseId,
  type ProgressState,
} from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { CapstoneList } from '../components/CapstoneList.tsx';

const PHASES: readonly PhaseId[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

/** The offline build uses the URL hash for its routes, so a phase link must not change it. */
function goTo(event: MouseEvent, id: string): void {
  event.preventDefault();
  const target = document.getElementById(id);
  target?.scrollIntoView();
  target?.focus({ preventScroll: true });
}

export function CurriculumPage() {
  const { t, lang, pick } = useI18n();
  const { record } = useProgress();
  const nextId = nextModuleStep(record, COURSE_MODULES)?.module.id;

  return (
    <div className="stack">
      <header className="page-head">
        <h1>{t('curriculum.title')}</h1>
        <p className="lead">{t('curriculum.lead')}</p>
      </header>

      <nav className="phase-nav" aria-label={t('curriculum.phases')}>
        <ul>
          {PHASES.map((phase) => (
            <li key={phase}>
              <a href={`#phase-${phase}`} onClick={(event) => goTo(event, `phase-${phase}`)}>
                {pick(PHASE_TITLES[phase])}
              </a>
            </li>
          ))}
          <li>
            <a href="#capstones" onClick={(event) => goTo(event, 'capstones')}>
              {t('curriculum.capstones')}
            </a>
          </li>
        </ul>
      </nav>

      {PHASES.map((phase) => {
        const modules = COURSE_MODULES.filter((module) => module.phase === phase);
        if (modules.length === 0) return null;
        return (
          <section key={phase} className="phase">
            <h2 className="phase-title" id={`phase-${phase}`} tabIndex={-1}>
              {pick(PHASE_TITLES[phase])}
            </h2>
            <p className="phase-outcome">{pick(PHASE_OUTCOMES[phase])}</p>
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
                          {lessons.required === 0
                            ? t('curriculum.emptyLessons')
                            : lessons.required === 1
                              ? t('curriculum.lessonOne')
                              : t('curriculum.lessons', { count: lessons.required })}
                          {!planned &&
                            needed.length > 0 &&
                            ` · ${t('curriculum.advice', { module: needed.join(', ') })}`}
                        </p>
                      </div>
                      <div className="module-actions">
                        <StatusBadge state={state} />
                        {planned ? null : (
                          <Link
                            className={
                              module.id === nextId
                                ? 'button button-small'
                                : 'button button-small button-ghost'
                            }
                            to={`/${lang}/chapter/${module.id}`}
                          >
                            {lang === 'es' ? 'Abrir' : 'Open'}
                            <span className="sr-only"> {module.id}</span>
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
        <h2 className="phase-title" id="capstones" tabIndex={-1}>
          {t('curriculum.capstones')}
        </h2>
        <CapstoneList />
      </section>
    </div>
  );
}
