/**
 * The passing policy a learner can read (AMD-013 §2.1, gates G33.21 and G33.22).
 *
 * The numbers come from the grading rules and the curriculum, never from the interface, so
 * the page cannot show a threshold the engine does not use. The checklist is a view of the
 * one completion predicate: it names the mandatory work that is still outstanding and does not
 * add a rule of its own.
 *
 * Pure: no browser, no storage, no clock.
 */

import { completionState, requiredCapstones, unresolvedCriticalErrors } from './completion.ts';
import {
  CAPSTONES,
  COURSE_MODULES,
  writtenModules,
  type Capstone,
  type CourseModule,
} from './curriculum.ts';
import {
  ASSESSMENT_PARTS,
  GRADING_THRESHOLD,
  MAX_SCORE,
  POINTS_PER_PART,
} from './grading.ts';
import type { ProgressRecord } from './progress.ts';

export interface PassingPolicy {
  /** Points needed for one assessment, for example 90. */
  readonly threshold: number;
  /** Points one assessment can give, for example 100. */
  readonly maxScore: number;
  readonly parts: number;
  readonly pointsPerPart: number;
  /** Written modules only. */
  readonly moduleCount: number;
  readonly requiredCapstoneCount: number;
}

/** The displayed policy, read from the grading constants and the curriculum. */
export function passingPolicy(
  modules: readonly CourseModule[] = COURSE_MODULES,
  capstones: readonly Capstone[] = CAPSTONES,
): PassingPolicy {
  return {
    threshold: GRADING_THRESHOLD,
    maxScore: MAX_SCORE,
    parts: ASSESSMENT_PARTS,
    pointsPerPart: POINTS_PER_PART,
    moduleCount: writtenModules(modules).length,
    requiredCapstoneCount: requiredCapstones(capstones).length,
  };
}

export const ELIGIBILITY_ITEMS = [
  'assessments',
  'capstones',
  'verification',
  'criticalErrors',
  'excel',
] as const;

export type EligibilityItemId = (typeof ELIGIBILITY_ITEMS)[number];

export interface EligibilityItem {
  readonly id: EligibilityItemId;
  readonly met: boolean;
  /** Ids or short labels of the work still outstanding, empty when the item is met. */
  readonly outstanding: readonly string[];
}

export interface Eligibility {
  /** True only when every mandatory item is met. The same rule as `courseComplete`. */
  readonly eligible: boolean;
  readonly items: readonly EligibilityItem[];
}

/**
 * What is still outstanding before the course is complete. The optional Excel extension is
 * listed as met with a note in the interface: it never blocks completion.
 */
export function eligibility(
  record: ProgressRecord,
  modules: readonly CourseModule[] = COURSE_MODULES,
  capstones: readonly Capstone[] = CAPSTONES,
): Eligibility {
  const state = completionState(record, modules, capstones);
  const errors = unresolvedCriticalErrors(record, modules);

  const unverified = requiredCapstones(capstones)
    .filter((capstone) => record.capstones[capstone.id]?.evidence.trim() === '')
    .map((capstone) => capstone.id)
    .filter((id) => !state.missingCapstones.includes(id));

  const items: EligibilityItem[] = [
    { id: 'assessments', met: state.missingModules.length === 0, outstanding: state.missingModules },
    { id: 'capstones', met: state.missingCapstones.length === 0, outstanding: state.missingCapstones },
    { id: 'verification', met: unverified.length === 0, outstanding: unverified },
    {
      id: 'criticalErrors',
      met: errors.length === 0,
      outstanding: errors.map((error) => error.moduleId),
    },
    { id: 'excel', met: true, outstanding: [] },
  ];

  return { eligible: items.every((item) => item.met), items };
}
