import type { Lang } from '../i18n/index.tsx';

const LANGS = ['en', 'es'] as const;

/** The EN / ES switch. Used by the app shell and by the content error page. */
export function LanguageSwitch({
  lang,
  onChange,
  label,
}: {
  lang: Lang;
  onChange: (lang: Lang) => void;
  label: string;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          className="segment"
          aria-pressed={lang === code}
          onClick={() => onChange(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
