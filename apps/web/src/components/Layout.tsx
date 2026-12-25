import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useI18n, type Lang } from '../i18n/index.tsx';
import { LanguageSwitch } from './LanguageSwitch.tsx';
import { useShownTheme } from '../state/theme.ts';
import { useProgress } from '../state/ProgressContext.tsx';
import { VERSION } from '../version.ts';

const NAV = [
  { path: 'dashboard', key: 'nav.dashboard' },
  { path: 'curriculum', key: 'nav.curriculum' },
  { path: 'workbench', key: 'nav.workbench' },
  { path: 'glossary', key: 'nav.glossary' },
  { path: 'sources', key: 'nav.sources' },
  { path: 'excel', key: 'nav.excel' },
  { path: 'settings', key: 'nav.settings' },
] as const;

export function Layout({ children }: { children: ReactNode }) {
  const { t, lang } = useI18n();
  const { record, setTheme, warning } = useProgress();
  const theme = useShownTheme(record.theme);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const menuButton = useRef<HTMLButtonElement>(null);
  const topbar = useRef<HTMLElement>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = lang;
  }, [theme, lang]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // The browser tab and a screen reader name the page by its heading. Home has the course name.
  // A page can load after this shell, so the title follows the heading when it comes.
  useEffect(() => {
    const course = t('app.title');
    const main = document.querySelector('#main');
    if (main === null) return;
    const name = (): void => {
      const heading = main.querySelector('h1')?.textContent?.trim() ?? course;
      const title = heading === course ? course : `${heading} — ${course}`;
      if (document.title !== title) document.title = title;
    };
    name();
    const observer = new MutationObserver(name);
    observer.observe(main, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
    };
  }, [t]);

  // The header can grow: pinned offsets follow its real height.
  useEffect(() => {
    const bar = topbar.current;
    if (bar === null) return;
    const root = document.documentElement;
    const apply = (): void => {
      root.style.setProperty('--header-h', `${Math.round(bar.getBoundingClientRect().height)}px`);
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(bar);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--header-h');
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  /** These pages open from the curriculum, so its link stays marked. */
  const inCurriculum = /^\/(en|es)\/(chapter|assessment|capstone)\//.test(location.pathname);
  const isCurrent = (path: string, isActive: boolean): boolean =>
    isActive || (path === 'curriculum' && inCurriculum);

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

      <header className="topbar" ref={topbar}>
        <button
          ref={menuButton}
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls={open ? 'sidebar' : undefined}
          onClick={() => setOpen((value) => !value)}
        >
          <span aria-hidden="true">{open ? '×' : '≡'}</span>
          <span className="menu-label">{open ? t('nav.close') : t('nav.menu')}</span>
        </button>

        <Link className="brand" to={`/${lang}/dashboard`}>
          <span className="brand-mark" aria-hidden="true">
            CT
          </span>
          <span className="brand-name">{t('app.title')}</span>
        </Link>

        <nav className="topbar-nav" aria-label={t('nav.menu')}>
          {NAV.map((item) => (
            <NavLink
              key={item.path}
              to={`/${lang}/${item.path}`}
              className={({ isActive }) =>
                isCurrent(item.path, isActive) ? 'topbar-link topbar-link-active' : 'topbar-link'
              }
            >
              {t(item.key)}
            </NavLink>
          ))}
        </nav>

        <div className="topbar-actions">
          <LanguageSwitch lang={lang} onChange={switchLanguage} label={t('nav.language')} />

          <div className="segmented" role="group" aria-label={t('nav.theme')}>
            <button
              type="button"
              className="segment"
              aria-pressed={theme === 'dark'}
              onClick={() => setTheme('dark')}
            >
              {t('nav.theme.dark')}
            </button>
            <button
              type="button"
              className="segment"
              aria-pressed={theme === 'light'}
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
        {open && (
          <>
            <div className="drawer-backdrop" aria-hidden="true" onClick={() => setOpen(false)} />
            <nav id="sidebar" className="drawer" aria-label={t('nav.menu')}>
              <ul>
                {NAV.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={`/${lang}/${item.path}`}
                      className={({ isActive }) =>
                        isCurrent(item.path, isActive) ? 'drawer-link drawer-link-active' : 'drawer-link'
                      }
                    >
                      {t(item.key)}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </>
        )}

        <main
          id="main"
          className={
            /^\/(en|es)\/(chapter|excel)\/[^/]+$/.test(location.pathname)
              ? 'main main-workspace'
              : 'main'
          }
          tabIndex={-1}
        >
          {children}
        </main>
      </div>

      <footer className="site-foot">
        <p className="small muted">
          {t('version.footer', {
            app: VERSION.applicationVersion,
            curriculum: VERSION.curriculumVersion,
            ts: VERSION.targetVersion,
          })}
        </p>
      </footer>
    </div>
  );
}
