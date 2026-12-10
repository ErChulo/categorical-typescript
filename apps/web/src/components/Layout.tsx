import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useI18n, type Lang } from '../i18n/index.tsx';
import { LanguageSwitch } from './LanguageSwitch.tsx';
import { useProgress } from '../state/ProgressContext.tsx';

const NAV = [
  { path: 'dashboard', key: 'nav.dashboard' },
  { path: 'curriculum', key: 'nav.curriculum' },
  { path: 'workbench', key: 'nav.workbench' },
  { path: 'glossary', key: 'nav.glossary' },
  { path: 'settings', key: 'nav.settings' },
] as const;

export function Layout({ children }: { children: ReactNode }) {
  const { t, lang } = useI18n();
  const { record, setTheme, warning } = useProgress();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.dataset.theme = record.theme;
    document.documentElement.lang = lang;
  }, [record.theme, lang]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const switchLanguage = (next: Lang): void => {
    if (next === lang) return;
    const rest = location.pathname.replace(/^\/(en|es)/, '');
    navigate(`/${next}${rest}${location.search}`, { replace: true });
  };

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        {lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}
      </a>

      <header className="topbar">
        <button
          type="button"
          className="icon-button menu-button"
          aria-expanded={open}
          aria-controls="sidebar"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{open ? t('nav.close') : t('nav.menu')}</span>
          <span aria-hidden="true">{open ? '×' : '≡'}</span>
        </button>

        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            →
          </span>
          <span>{t('app.title')}</span>
        </div>

        <div className="topbar-actions">
          <LanguageSwitch lang={lang} onChange={switchLanguage} label={t('nav.language')} />

          <div className="segmented" role="group" aria-label={t('nav.theme')}>
            <button
              type="button"
              className="segment"
              aria-pressed={record.theme === 'dark'}
              onClick={() => setTheme('dark')}
            >
              {t('nav.theme.dark')}
            </button>
            <button
              type="button"
              className="segment"
              aria-pressed={record.theme === 'light'}
              onClick={() => setTheme('light')}
            >
              {t('nav.theme.light')}
            </button>
          </div>
        </div>
      </header>

      {warning !== null && (
        <p className="banner banner-warn" role="status">
          {warning}
        </p>
      )}

      <div className="body">
        <nav id="sidebar" className={`sidebar${open ? ' sidebar-open' : ''}`} aria-label={t('nav.menu')}>
          <ul>
            {NAV.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={`/${lang}/${item.path}`}
                  className={({ isActive }) => (isActive ? 'nav-link nav-link-active' : 'nav-link')}
                >
                  {t(item.key)}
                </NavLink>
              </li>
            ))}
          </ul>
          <p className="sidebar-note">
            {lang === 'es' ? 'Revisión del curso' : 'Course revision'} {record.courseRevision}
          </p>
        </nav>

        <main id="main" className="main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
