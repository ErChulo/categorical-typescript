import {
  CAPSTONES,
  COURSE_MODULES,
  COURSE_REVISION,
  type ProgressImportContext,
} from '@ct/course-core';
import { ASSESSMENTS, BANK_ITEMS, CAPSTONE_ASSESSMENTS } from './graded.ts';

/** The one course context used by import, hydration, save and answer-gating checks. */
export const PROGRESS_VALIDATION_CONTEXT: ProgressImportContext = {
  modules: COURSE_MODULES,
  assessments: [...ASSESSMENTS.values()],
  capstones: CAPSTONES,
  capstoneAssessments: [...CAPSTONE_ASSESSMENTS.values()],
  courseRevision: COURSE_REVISION,
  bankItemIds: [...BANK_ITEMS.keys()],
};
