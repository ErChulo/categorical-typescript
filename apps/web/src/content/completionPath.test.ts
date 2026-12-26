import {
  CAPSTONES,
  COURSE_MODULES,
  COURSE_REVISION,
  addAttempt,
  addCapstoneAttempt,
  completionState,
  createEmptyRecord,
  gradeAttempt,
  markCapstonePassed,
  markLessonComplete,
  markModulePassed,
  nextModuleStep,
  parseProgressText,
  requiredCapstones,
  serializeProgress,
  validateImportedProgress,
  type ProgressImportContext,
  type ProgressRecord,
} from '@ct/course-core';
import { earlierGrade } from '@ct/course-core/earlier-grade';
import { describe, expect, it } from 'vitest';
import { CAPSTONE_ASSESSMENTS } from './index.ts';
import { PROGRESS_VALIDATION_CONTEXT } from './progressContext.ts';
import { moduleAttemptForTest } from './testAttempts.ts';

const START = Date.parse('2026-12-20T08:00:00.000Z');

/** Follow only the step that the dashboard shows, then pass C01 to C06. */
function finishCourse(context: ProgressImportContext): ProgressRecord {
  let clock = START;
  const tick = (): string => new Date((clock += 60_000)).toISOString();
  let record = createEmptyRecord(COURSE_REVISION, new Date(START).toISOString(), 'en', 'light');
  const visited: string[] = [];

  for (let step = nextModuleStep(record, context.modules); step !== null; ) {
    const { module, lessonId } = step;
    const at = tick();
    if (lessonId !== null) {
      const done = markLessonComplete(record, module, lessonId, at, context);
      if (!done.ok) throw new Error(done.error);
      record = done.record;
    } else {
      const attempt = moduleAttemptForTest(module.id, at);
      const added = addAttempt(record, module.id, attempt, at, context);
      if (!added.ok) throw new Error(added.error);
      const passed = markModulePassed(
        added.record,
        module,
        attempt,
        at,
        context,
      );
      if (!passed.ok) throw new Error(passed.error);
      record = passed.record;
      visited.push(module.id);
    }
    step = nextModuleStep(record, context.modules);
  }
  expect(visited[0]).toBe('M01');
  expect(completionState(record, context.modules)).toMatchObject({
    complete: false,
    missingModules: [],
    missingCapstones: ['C01', 'C02', 'C03', 'C04', 'C05', 'C06'],
  });

  for (const capstone of requiredCapstones(CAPSTONES)) {
    const assessment = CAPSTONE_ASSESSMENTS.get(capstone.id);
    if (assessment === undefined) throw new Error(`missing ${capstone.id} assessment`);
    const grade = earlierGrade(
      assessment.parts,
      Object.fromEntries(
        assessment.parts.flatMap((part) =>
          part.checks.map((check) => [check.id, check.answers[0] ?? '']),
        ),
      ),
    );
    const at = tick();
    const graded = gradeAttempt({
      assessmentId: capstone.id,
      at,
      variant: 1,
      hintsUsed: 0,
      scores: assessment.parts.map((part, index) => ({
        part: part.id,
        points: grade.scores[index]?.points ?? 0,
        evidence: 'Work shown.',
      })),
      criticalErrors: grade.criticalErrors,
    });
    if (!graded.ok) throw new Error(graded.error);
    const added = addCapstoneAttempt(
      record,
      capstone.id,
      graded.attempt,
      at,
      context,
    );
    if (!added.ok) throw new Error(added.error);
    const passed = markCapstonePassed(
      added.record,
      capstone.id,
      'Work shown.',
      at,
      context,
    );
    if (!passed.ok) throw new Error(passed.error);
    record = passed.record;
  }
  return record;
}

/** Each release, the revision it stored, and the content that it did not have yet. */
const RELEASES = [
  {
    release: 'v1.0',
    revision: '2026.2',
    newModules: [
      'M05', 'M06', 'M07', 'M15', 'M16', 'M17', 'M18',
      'M19', 'M20', 'M21', 'M22', 'M23', 'M24', 'M25',
      'M26', 'M27', 'M28', 'M29', 'M30', 'M31', 'M32',
      'M33', 'M34', 'M35', 'M36', 'M37', 'M38', 'M39',
      'M40', 'M41', 'M42', 'M43',
    ],
    newLessons: ['M08.L2'],
    next: 'M05.L1',
  },
  {
    release: 'v1.1',
    revision: '2026.3',
    newModules: [
      'M15', 'M16', 'M18', 'M19', 'M20', 'M21', 'M25',
      'M27', 'M28', 'M29', 'M30', 'M31', 'M32', 'M33',
      'M34', 'M35', 'M36', 'M37', 'M38', 'M39', 'M40',
      'M41', 'M42', 'M43',
    ],
    newLessons: ['M08.L2'],
    next: 'M15.L1',
  },
];

describe('course completion', () => {
  it('is reachable from fresh progress with the shipped lessons and assessments', () => {
    const record = finishCourse(PROGRESS_VALIDATION_CONTEXT);
    expect(completionState(record, COURSE_MODULES).complete).toBe(true);
    const parsed = parseProgressText(serializeProgress(record));
    if (!parsed.ok) throw new Error(parsed.error);
    expect(validateImportedProgress(parsed.record, PROGRESS_VALIDATION_CONTEXT).ok).toBe(true);
  });

  it.each(RELEASES)(
    'keeps every pass of a learner who finished $release and asks only for the new modules',
    ({ revision, newModules, newLessons, next }) => {
      // In the old release the new modules had no lessons.
      const old = finishCourse({
        ...PROGRESS_VALIDATION_CONTEXT,
        modules: COURSE_MODULES.map((module, index, all) => {
          const before = all
            .slice(0, index)
            .filter((item) => item.lessons.length > 0 && !newModules.includes(item.id))
            .at(-1);
          return {
            ...module,
            prerequisites: before === undefined ? [] : [before.id],
            lessons: newModules.includes(module.id)
              ? []
              : module.lessons.filter((lesson) => !newLessons.includes(lesson.id)),
          };
        }),
      });
      const parsed = parseProgressText(serializeProgress({ ...old, courseRevision: revision }));
      if (!parsed.ok) throw new Error(parsed.error);

      expect(parsed.record.modules).toEqual(old.modules);
      expect(parsed.record.capstones).toEqual(old.capstones);
      const checked = validateImportedProgress(parsed.record, PROGRESS_VALIDATION_CONTEXT);
      expect(checked).toMatchObject({ ok: true });
      expect(completionState(parsed.record, COURSE_MODULES)).toMatchObject({
        complete: false,
        missingModules: newModules,
        missingCapstones: [],
      });
      expect(nextModuleStep(parsed.record, COURSE_MODULES)).toMatchObject({ lessonId: next });
    },
  );
});
