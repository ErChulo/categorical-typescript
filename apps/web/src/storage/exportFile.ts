/**
 * One file for progress and the learner's code (OI-033). The reader lives in
 * `@ct/course-core` (`parseAppImport`), so the format is tested without a browser.
 */

import { buildExport, type CodeDraftSet, type ProgressRecord } from '@ct/course-core';

export function downloadText(name: string, text: string, type: string): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function downloadExport(progress: ProgressRecord, code: CodeDraftSet): void {
  downloadText(
    `categorical-typescript-export-${progress.updatedAt.slice(0, 10)}.json`,
    `${JSON.stringify(buildExport(progress, code), null, 2)}\n`,
    'application/json',
  );
}
