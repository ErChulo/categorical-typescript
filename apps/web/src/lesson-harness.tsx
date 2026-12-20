/**
 * Development-only harness for the real lesson body (`LessonBody`) of any authored lesson.
 *
 * M08.L1 and M08.L2 previews stay locked until M07 can be passed through a reviewed assessment
 * (and the later authored modules stay locked behind earlier unreviewed assessments). Browser
 * tests use this page to exercise the real lesson component with the real lesson data and the
 * app stylesheet, without a forged progress record. Vite serves the page in development; the
 * production build reads `index.html` only, so this file is not part of the hosted or offline
 * bundle.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { getLesson } from './content/index.ts';
import { I18nProvider, type Lang } from './i18n/index.tsx';
import { LessonBody } from './components/LessonBody.tsx';
import './styles.css';

const params = new URLSearchParams(window.location.search);
const lang: Lang = params.get('lang') === 'es' ? 'es' : 'en';
const theme = params.get('theme') === 'dark' ? 'dark' : 'light';
const lessonId = params.get('lesson') ?? 'M08.L2';
document.documentElement.lang = lang;
document.documentElement.dataset.theme = theme;

const lesson = getLesson(lessonId);

function Harness() {
  if (lesson === undefined) {
    return (
      <div className="shell">
        <div className="body">
          <main id="main" className="main main-workspace" tabIndex={-1}>
            <p role="alert">That lesson is missing: {lessonId}.</p>
          </main>
        </div>
      </div>
    );
  }

  return (
    <MemoryRouter>
      <I18nProvider lang={lang}>
        <div className="shell">
          <div className="body">
            <main id="main" className="main main-workspace" tabIndex={-1}>
              <article className="stack">
                <header className="module-head">
                  <h1>
                    <span className="mono muted">{lesson.id}</span> {lesson.title[lang]}
                  </h1>
                  <p className="lead">
                    {lang === 'es'
                      ? 'Página de pruebas de la lección: renderiza el componente real LessonBody con los datos reales de la lección.'
                      : 'Lesson test harness: renders the real LessonBody component with the real lesson data.'}
                  </p>
                </header>
                <div className="lesson-body">
                  <LessonBody content={lesson} sectionLevel={2} />
                </div>
              </article>
            </main>
          </div>
        </div>
      </I18nProvider>
    </MemoryRouter>
  );
}

const container = document.getElementById('root');
if (container === null) throw new Error('Root element is missing.');

createRoot(container).render(
  <StrictMode>
    <Harness />
  </StrictMode>,
);
