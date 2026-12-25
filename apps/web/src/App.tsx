import { lazy, useEffect, useState, type ComponentType } from 'react';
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
import { NotFound } from './components/NotFound.tsx';
import { PageBoundary } from './components/PageBoundary.tsx';
import { Layout } from './components/Layout.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';

const page = <K extends string>(name: K, load: () => Promise<Record<K, ComponentType>>) =>
  lazy(async () => ({ default: (await load())[name] }));

// Home is in the first file. Each other page is its own file, and the editor comes with the pages
// that have code.
const CurriculumPage = page('CurriculumPage', () => import('./pages/CurriculumPage.tsx'));
const PreviewPage = page('PreviewPage', () => import('./pages/PreviewPage.tsx'));
const ChapterPage = page('ChapterPage', () => import('./pages/ChapterPage.tsx'));
const WorkbenchPage = page('WorkbenchPage', () => import('./pages/WorkbenchPage.tsx'));
const GlossaryPage = page('GlossaryPage', () => import('./pages/GlossaryPage.tsx'));
const SourcesPage = page('SourcesPage', () => import('./pages/SourcesPage.tsx'));
const SettingsPage = page('SettingsPage', () => import('./pages/SettingsPage.tsx'));
const AssessmentPage = page('AssessmentPage', () => import('./pages/AssessmentPage.tsx'));
const CapstonePage = page('CapstonePage', () => import('./pages/CapstonePage.tsx'));
const ExcelPage = page('ExcelPage', () => import('./pages/ExcelPage.tsx'));
const ExcelLessonPage = page('ExcelLessonPage', () => import('./pages/ExcelLessonPage.tsx'));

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
  const { pathname } = useLocation();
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
          <PageBoundary page={pathname}>
            <PreviewPage />
          </PageBoundary>
        </main>
      </div>
    </div>
  );
}

function LangShell() {
  const { lang } = useParams();
  const { pathname } = useLocation();
  if (!isLang(lang)) return <Navigate to="/en/dashboard" replace />;

  return (
    <I18nProvider lang={lang}>
      <ProgressProvider initialLanguage={lang} initialTheme="system">
        <CodeProvider>
          <LangSync lang={lang} />
          <RouteScroll />
        <Layout>
          <PageBoundary page={pathname}>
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
            <Route path="*" element={<NotFound what="page" />} />
          </Routes>
          </PageBoundary>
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
