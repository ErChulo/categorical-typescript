/**
 * Development-only harness for the real composition panel (`CompositionLab`).
 *
 * The only lesson with a composition visual is M08.L1, whose preview stays locked until M07 can
 * be passed through a reviewed assessment. Browser tests use this page to exercise the real
 * component with the real M08.L1 visual data and the app stylesheet, without a forged progress
 * record. Vite serves the page in development; the production build reads `index.html` only, so
 * this file is not part of the hosted or offline bundle.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { getLesson } from './content/index.ts';
import { I18nProvider, type Lang } from './i18n/index.tsx';
import { CompositionLab } from './components/CompositionLab.tsx';
import './styles.css';

const params = new URLSearchParams(window.location.search);
const lang: Lang = params.get('lang') === 'es' ? 'es' : 'en';
const theme = params.get('theme') === 'dark' ? 'dark' : 'light';
document.documentElement.lang = lang;
document.documentElement.dataset.theme = theme;

const lesson = getLesson('M08.L1');
const visual = lesson?.visual;

function Harness() {
  if (visual?.kind !== 'composition') {
    return (
      <div className="shell">
        <div className="body">
          <main id="main" className="main main-workspace" tabIndex={-1}>
            <p role="alert">The M08.L1 composition visual is missing.</p>
          </main>
        </div>
      </div>
    );
  }

  return (
    <I18nProvider lang={lang}>
      <div className="shell">
        <div className="body">
          <main id="main" className="main main-workspace" tabIndex={-1}>
            <article className="stack">
              <header className="module-head">
                <h1>
                  {lang === 'es'
                    ? 'Banco de pruebas del panel de composición'
                    : 'Composition panel test harness'}
                </h1>
                <p className="lead">
                  {lang === 'es'
                    ? 'Renderiza el componente real CompositionLab con los datos visuales reales de M08.L1.'
                    : 'Renders the real CompositionLab component with the real M08.L1 visual data.'}
                </p>
              </header>
              <div className="lesson-body">
                <CompositionLab visual={visual} />
              </div>
            </article>
          </main>
        </div>
      </div>
    </I18nProvider>
  );
}

const container = document.getElementById('root');
if (container === null) throw new Error('Root element is missing.');

createRoot(container).render(
  <StrictMode>
    <Harness />
  </StrictMode>,
);
