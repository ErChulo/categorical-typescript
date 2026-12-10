/**
 * One file for progress and the learner's code (OI-033). The reader lives in
 * `@ct/course-core` (`parseAppImport`), so the format is tested without a browser.
 */

import { buildExport, type CodeDraftSet, type ProgressRecord } from '@ct/course-core';

export function downloadExport(progress: ProgressRecord, code: CodeDraftSet): void {
  const text = `${JSON.stringify(buildExport(progress, code), null, 2)}\n`;
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `categorical-typescript-export-${progress.updatedAt.slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
