import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  COURSE_MODULES,
  EXCEL_MODULES,
  PHASE_OUTCOMES,
  PHASE_TITLES,
  deriveModuleStatus,
  lessonProgress,
  missingPrerequisites,
  nextModuleStep,
  type PhaseId,
  type ProgressState,
} from '@ct/course-core';
import { moduleReuse } from '../content/search.ts';
import { useI18n } from '../i18n/index.tsx';
import { useProgress } from '../state/ProgressContext.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { CourseSearch } from '../components/CourseSearch.tsx';
import { CapstoneList } from '../components/CapstoneList.tsx';
import { SpinePath } from '../components/SpinePath.tsx';

const PHASES: readonly PhaseId[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

/** The offline build uses the URL hash for its routes, so a phase link must not change it. */
function goTo(event: MouseEvent, id: string): void {
  event.preventDefault();
  const target = document.getElementById(id);
  const phase = target?.closest('details');
  if (phase != null) phase.open = true;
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

      <CourseSearch />

      <SpinePath />

      <nav className="phase-nav" aria-label={t('curriculum.phases')}>
        <ul>
          {PHASES.map((phase) => (
            <li key={phase}>
              <a
                href={`#phase-${phase}`}
                aria-label={pick(PHASE_TITLES[phase])}
                onClick={(event) => goTo(event, `phase-${phase}`)}
              >
                {/* A phone shows only the letters, in one row. The label keeps the full name. */}
                {pick(PHASE_TITLES[phase])
                  .split(/\b([A-H])\b/)
                  .map((part, index) =>
                    index === 1 ? part : (
                      <span className="phase-nav-name" key={index}>
                        {part}
                      </span>
                    ),
                  )}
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
        const passed = modules.filter(
          (module) => deriveModuleStatus(record, module, COURSE_MODULES) === 'PASSED',
        ).length;
        return (
          // Only the phase of the next module is open. The others show what you can do after them.
          <details
            key={phase}
            className="phase"
            open={modules.some((module) => module.id === (nextId ?? COURSE_MODULES[0]!.id))}
          >
            <summary>
              <h2 className="phase-title" id={`phase-${phase}`} tabIndex={-1}>
                {pick(PHASE_TITLES[phase])}
              </h2>
              <span className="phase-count small muted">
                {t('curriculum.phaseCount', { passed, count: modules.length })}
              </span>
              <span className="phase-outcome">{pick(PHASE_OUTCOMES[phase])}</span>
            </summary>
            <ul className="module-list">
              {modules.map((module) => {
                const state: ProgressState = deriveModuleStatus(record, module, COURSE_MODULES);
                const lessons = lessonProgress(record, module);
                const planned = state === 'ROADMAP';
                const needed = missingPrerequisites(record, module);
                const reuse = moduleReuse(module.id);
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
                            state !== 'PASSED' &&
                            ` · ${
                              needed.length > 0
                                ? t('curriculum.advice', { module: needed.join(', ') })
                                : t('curriculum.assessmentOpen')
                            }`}
                          {reuse.length > 0 &&
                            ` · ${t('curriculum.reuse', { modules: reuse.join(', ') })}`}
                        </p>
                      </div>
                      <div className="module-actions">
                        {state !== 'AVAILABLE' && <StatusBadge state={state} />}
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
          </details>
        );
      })}

      <section className="phase">
        <h2 className="phase-title" id="capstones" tabIndex={-1}>
          {t('curriculum.capstones')}
        </h2>
        <CapstoneList />
      </section>

      <section>
        <h2 className="phase-title">{t('excel.title')}</h2>
        <p className="muted">
          {t('curriculum.excel', {
            written: EXCEL_MODULES.filter((module) => module.status === 'draft').length,
            total: EXCEL_MODULES.length,
          })}
        </p>
        <Link className="button button-ghost" to={`/${lang}/excel`}>
          {t('curriculum.openExcel')}
        </Link>
      </section>
    </div>
  );
}
