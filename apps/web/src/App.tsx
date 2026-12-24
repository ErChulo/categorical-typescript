import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  HashRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { I18nProvider, type Lang } from './i18n/index.tsx';
import { useShownTheme } from './state/theme.ts';
import { ProgressProvider, useProgress } from './state/ProgressContext.tsx';
import { CodeProvider } from './state/CodeContext.tsx';
import { loadProgress, readProgressMirror } from './storage/progressStore.ts';
import { Layout } from './components/Layout.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { CurriculumPage } from './pages/CurriculumPage.tsx';
import { PreviewPage } from './pages/PreviewPage.tsx';
import { ChapterPage } from './pages/ChapterPage.tsx';
import { WorkbenchPage } from './pages/WorkbenchPage.tsx';
import { GlossaryPage } from './pages/GlossaryPage.tsx';
import { SourcesPage } from './pages/SourcesPage.tsx';
import { SettingsPage } from './pages/SettingsPage.tsx';
import { AssessmentPage } from './pages/AssessmentPage.tsx';
import { CapstonePage } from './pages/CapstonePage.tsx';
import { ExcelPage } from './pages/ExcelPage.tsx';
import { ExcelLessonPage } from './pages/ExcelLessonPage.tsx';

const isLang = (value: string | undefined): value is Lang => value === 'en' || value === 'es';

/** Start each route at the top unless the URL names an element in the page. */
function RouteScroll() {
  const location = useLocation();
  useEffect(() => {
    if (location.hash === '') window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);
  return null;
}

/** Keeps the stored record in step with the URL language. Progress itself does not move. */
function LangSync({ lang }: { lang: Lang }) {
  const { record, setLanguage } = useProgress();
  useEffect(() => {
    if (record.language !== lang) setLanguage(lang);
  }, [lang, record.language, setLanguage]);
  return null;
}

function RedirectToStoredLanguage() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    // The record can live in IndexedDB, so the redirect waits for the store.
    void loadProgress().then((outcome) => {
      if (cancelled) return;
      const lang: Lang = outcome.record?.language === 'es' ? 'es' : 'en';
      navigate(`/${lang}/dashboard${location.search}`, { replace: true });
    });
    return () => {
      cancelled = true;
    };
  }, [navigate, location.search]);

  return <p className="loading">…</p>;
}

function NotFound() {
  const { lang } = useParams();
  return (
    <div className="stack">
      <h1>404</h1>
      <p>{lang === 'es' ? 'Esa página no existe.' : 'That page does not exist.'}</p>
      <Link className="button" to={`/${isLang(lang) ? lang : 'en'}/dashboard`}>
        {lang === 'es' ? 'Ir al panel' : 'Go to dashboard'}
      </Link>
    </div>
  );
}

/**
 * The preview sits outside the progress and code providers on purpose: opening it, stepping
 * through a visual and leaving it must write no record, no draft and no database.
 */
function PreviewShell() {
  const { lang } = useParams();
  if (!isLang(lang)) return <Navigate to="/en/dashboard" replace />;

  return (
    <I18nProvider lang={lang}>
      <PreviewFrame lang={lang} />
    </I18nProvider>
  );
}

function PreviewFrame({ lang }: { lang: Lang }) {
  // Read only: the preview never writes the record.
  const [setting] = useState(() => readProgressMirror()?.theme);
  const theme = useShownTheme(setting);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = theme;
  }, [lang, theme]);

  return (
    <div className="shell">
      <div className="body">
        <main id="main" className="main main-workspace" tabIndex={-1}>
          <PreviewPage />
        </main>
      </div>
    </div>
  );
}

function LangShell() {
  const { lang } = useParams();
  if (!isLang(lang)) return <Navigate to="/en/dashboard" replace />;

  return (
    <I18nProvider lang={lang}>
      <ProgressProvider initialLanguage={lang} initialTheme="system">
        <CodeProvider>
          <LangSync lang={lang} />
          <RouteScroll />
        <Layout>
          <Routes>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="curriculum" element={<CurriculumPage />} />
            <Route path="chapter/:moduleId" element={<ChapterPage />} />
            <Route path="assessment/:moduleId" element={<AssessmentPage />} />
            <Route path="capstone/:capstoneId" element={<CapstonePage />} />
            <Route path="workbench" element={<WorkbenchPage />} />
            <Route path="excel" element={<ExcelPage />} />
            <Route path="excel/:moduleId" element={<ExcelLessonPage />} />
            <Route path="glossary" element={<GlossaryPage />} />
            <Route path="sources" element={<SourcesPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Layout>
        </CodeProvider>
      </ProgressProvider>
    </I18nProvider>
  );
}

const isFile = window.location.protocol === 'file:';
const Router = isFile ? HashRouter : BrowserRouter;
/** A site served from a subpath (GitHub Pages) needs the path on every route. */
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || undefined;

export function App() {
  return (
    <Router basename={isFile ? undefined : basename}>
      <Routes>
        <Route path="/" element={<RedirectToStoredLanguage />} />
        <Route path="/:lang/preview/:lessonId" element={<PreviewShell />} />
        <Route path="/:lang/*" element={<LangShell />} />
        <Route path="*" element={<Navigate to="/en/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
