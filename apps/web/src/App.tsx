import { useEffect } from 'react';
import {
  BrowserRouter,
  HashRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { I18nProvider, type Lang } from './i18n/index.tsx';
import { ProgressProvider, useProgress } from './state/ProgressContext.tsx';
import { Layout } from './components/Layout.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { CurriculumPage } from './pages/CurriculumPage.tsx';
import { ChapterPage } from './pages/ChapterPage.tsx';
import { WorkbenchPage } from './pages/WorkbenchPage.tsx';
import { GlossaryPage } from './pages/GlossaryPage.tsx';
import { SettingsPage } from './pages/SettingsPage.tsx';

const isLang = (value: string | undefined): value is Lang => value === 'en' || value === 'es';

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
    let lang: Lang = 'en';
    try {
      const raw = window.localStorage.getItem('ct.progress.v1');
      if (raw !== null) {
        const parsed = JSON.parse(raw) as { language?: unknown };
        if (parsed.language === 'es') lang = 'es';
      }
    } catch {
      lang = 'en';
    }
    navigate(`/${lang}/dashboard${location.search}`, { replace: true });
  }, [navigate, location.search]);

  return <p className="loading">…</p>;
}

function NotFound() {
  const { lang } = useParams();
  return (
    <div className="stack">
      <h1>404</h1>
      <p>{lang === 'es' ? 'Esa página no existe.' : 'That page does not exist.'}</p>
      <a className="button" href={`#/${isLang(lang) ? lang : 'en'}/dashboard`}>
        {lang === 'es' ? 'Ir al panel' : 'Go to dashboard'}
      </a>
    </div>
  );
}

function LangShell() {
  const { lang } = useParams();
  if (!isLang(lang)) return <Navigate to="/en/dashboard" replace />;

  return (
    <I18nProvider lang={lang}>
      <ProgressProvider initialLanguage={lang} initialTheme="light">
        <LangSync lang={lang} />
        <Layout>
          <Routes>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="curriculum" element={<CurriculumPage />} />
            <Route path="chapter/:moduleId" element={<ChapterPage />} />
            <Route path="workbench" element={<WorkbenchPage />} />
            <Route path="glossary" element={<GlossaryPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </ProgressProvider>
    </I18nProvider>
  );
}

const Router = window.location.protocol === 'file:' ? HashRouter : BrowserRouter;

export function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<RedirectToStoredLanguage />} />
        <Route path="/:lang/*" element={<LangShell />} />
        <Route path="*" element={<Navigate to="/en/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
