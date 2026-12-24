import { useSyncExternalStore } from 'react';
import type { Theme } from '@ct/course-core';

/** The two themes that `styles.css` can show. */
export type ShownTheme = 'dark' | 'light';

const deviceQuery = (): MediaQueryList | null =>
  typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

/** The theme to show for a stored setting. A missing or unknown setting follows the device. */
export function shownTheme(setting: unknown): ShownTheme {
  if (setting === 'dark' || setting === 'light') return setting;
  return deviceQuery()?.matches === true ? 'dark' : 'light';
}

function onDeviceChange(notify: () => void): () => void {
  const query = deviceQuery();
  query?.addEventListener('change', notify);
  return () => query?.removeEventListener('change', notify);
}

/** The theme to show now. It changes with the device when the setting is `system`. */
export function useShownTheme(setting: Theme | undefined): ShownTheme {
  return useSyncExternalStore(onDeviceChange, () => shownTheme(setting));
}
