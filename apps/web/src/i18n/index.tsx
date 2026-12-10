import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { LocalizedText } from '@ct/course-core';
import { en, type Dictionary, type MessageKey } from './en.ts';
import { es } from './es.ts';

export type Lang = 'en' | 'es';

const DICTIONARIES: Record<Lang, Dictionary> = { en, es };

export function translate(
  lang: Lang,
  key: MessageKey,
  vars?: Readonly<Record<string, string | number>>,
): string {
  const template = DICTIONARIES[lang][key];
  if (vars === undefined) return template;
  return Object.entries(vars).reduce(
    (text, [name, replacement]) => text.replaceAll(`{${name}}`, String(replacement)),
    template,
  );
}

export interface I18n {
  readonly lang: Lang;
  readonly t: (key: MessageKey, vars?: Readonly<Record<string, string | number>>) => string;
  readonly pick: (text: LocalizedText) => string;
}

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const value = useMemo<I18n>(() => {
    return {
      lang,
      t: (key, vars) => translate(lang, key, vars),
      pick: (text) => text[lang],
    };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const value = useContext(I18nContext);
  if (value === null) throw new Error('useI18n used outside I18nProvider.');
  return value;
}
