import type { ProgressState } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';

export function StatusBadge({ state }: { state: ProgressState }) {
  const { t } = useI18n();
  return (
    <span className={`badge badge-${state.toLowerCase()}`}>
      <span className="badge-dot" aria-hidden="true" />
      {t(`status.${state}`)}
    </span>
  );
}
