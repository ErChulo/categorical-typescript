import { useLayoutEffect, useState } from 'react';
import { CodeBlock } from '../highlight/CodeBlock.tsx';
import { translate, type Lang } from '../i18n/index.tsx';
import type { MessageKey } from '../i18n/en.ts';
import type { ContentProblem } from '../content/graded.ts';
import { shownTheme } from '../state/theme.ts';
import { LanguageSwitch } from './LanguageSwitch.tsx';

interface StoredRecord {
  readonly language?: unknown;
  readonly theme?: unknown;
}

const isLang = (value: string | undefined): value is Lang => value === 'en' || value === 'es';

function readStored(): StoredRecord {
  try {
    const raw = window.localStorage.getItem('ct.progress.v1');
    return raw === null ? {} : (JSON.parse(raw) as StoredRecord);
  } catch {
    return {};
  }
}

/** The page runs before the router, so the language comes from the URL or the stored record. */
function initialLang(stored: StoredRecord): Lang {
  const fromUrl = `${window.location.pathname}${window.location.hash}`.match(/\/(en|es)(\/|$)/)?.[1];
  if (isLang(fromUrl)) return fromUrl;
  return stored.language === 'es' ? 'es' : 'en';
}

export function ContentErrorPage({ problems }: { problems: readonly ContentProblem[] }) {
  const [stored] = useState(readStored);
  const [lang, setLang] = useState<Lang>(() => initialLang(stored));
  const t = (key: MessageKey, vars?: Readonly<Record<string, string | number>>): string =>
    translate(lang, key, vars);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = shownTheme(stored.theme);
    document.documentElement.lang = lang;
    document.title = `${translate(lang, 'error.titleTag')} — Categorical TypeScript`;
  }, [lang, stored]);

  return (
    <div className="error-shell">
      <header className="error-topbar">
        <span className="brand">
          <span className="brand-mark" aria-hidden="true">
            →
          </span>
          {t('app.title')}
        </span>
        <LanguageSwitch lang={lang} onChange={setLang} label={t('nav.language')} />
      </header>

      <main className="error-main">
        <h1>{t('error.title')}</h1>
        <p className="error-lead">{t('error.lead')}</p>
        <p className="error-safe">{t('error.safe')}</p>

        <h2 className="error-heading">{t('error.found', { count: problems.length })}</h2>
        <ul className="problem-list">
          {problems.map((problem, index) => (
            <li className="problem" key={index}>
              <dl className="problem-facts">
                <div>
                  <dt>{t('error.file')}</dt>
                  <dd className="mono">{problem.file}</dd>
                </div>
                {problem.field !== undefined && (
                  <div>
                    <dt>{t('error.field')}</dt>
                    <dd className="mono">{problem.field}</dd>
                  </div>
                )}
              </dl>
              <p className="problem-message">{problem.message}</p>
              <span className="tag mono">{problem.code}</span>
            </li>
          ))}
        </ul>
        {lang === 'es' && (
          <p className="small muted error-check-language">{t('error.checkLanguage')}</p>
        )}

        <h2 className="error-heading">{t('error.fixTitle')}</h2>
        <ol className="fix-steps">
          <li>{t('error.fix1')}</li>
          <li>{t('error.fix2')}</li>
          <li>{t('error.fix3')}</li>
          <li>{t('error.fix4')}</li>
        </ol>
        <CodeBlock
          text="npm run validate:content"
          language="bash"
          kind="command"
          className="code-block"
        />

        <button
          type="button"
          className="button error-reload"
          onClick={() => window.location.reload()}
        >
          {t('error.reload')}
        </button>

        <p className="small muted error-note">{t('error.buildNote')}</p>
        <p className="small muted mono error-note">{t('error.docs')}</p>
      </main>
    </div>
  );
}
