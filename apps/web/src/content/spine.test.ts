import { COURSE_MODULES, SPINE, SPINE_SETUP } from '@ct/course-core';
import { describe, expect, it } from 'vitest';
import { courseRefs } from './courseRefs.ts';
import { LESSONS } from './index.ts';

const moduleIds = SPINE.flatMap((step) => step.moduleIds);
const path = [...SPINE_SETUP, ...moduleIds].flatMap(
  (id) => COURSE_MODULES.find((module) => module.id === id)!.lessons.filter((l) => l.authored).map((l) => l.id),
);
const lessons = path.map((id) => LESSONS.get(id)!);
const onSpine = lessons.filter((lesson) => moduleIds.includes(lesson.moduleId));

/** English strings only: the Spanish text names the same lessons. */
const english = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.flatMap(english);
  if (typeof value !== 'object' || value === null) return [];
  const record = value as Record<string, unknown>;
  return typeof record.en === 'string' ? [record.en] : Object.values(record).flatMap(english);
};

describe('the functional-modeling path', () => {
  it('has 12 questions and names each module one time', () => {
    expect(SPINE).toHaveLength(12);
    expect(new Set(moduleIds).size).toBe(moduleIds.length);
    expect(moduleIds.filter((id) => SPINE_SETUP.includes(id))).toEqual([]);
  });

  it('puts each required lesson before the lesson that needs it', () => {
    const late = onSpine.flatMap((lesson) =>
      lesson.prerequisites.lessons
        .filter((needed) => !path.slice(0, path.indexOf(lesson.id)).includes(needed))
        .map((needed) => `${lesson.id} needs ${needed}`),
    );
    expect(late).toEqual([]);
  });

  it('lists each mention of a lesson that the learner has not reached', () => {
    const ahead = onSpine.flatMap((lesson) => {
      const reached = path.slice(0, path.indexOf(lesson.id) + 1);
      return english(lesson)
        .flatMap(courseRefs)
        .filter((ref) =>
          ref.lessonId === null
            ? !reached.some((id) => id.startsWith(`${ref.moduleId}.`))
            : !reached.includes(ref.lessonId),
        )
        .map((ref) => `${lesson.id} -> ${ref.lessonId ?? ref.moduleId}`);
    });
    // Each of these only says that a later lesson explains more. None of them assumes that lesson.
    expect([...new Set(ahead)].sort()).toEqual([
      'M06.L1 -> M06.L2',
      'M06.L1 -> M11',
      'M12.L1 -> M14.L2',
      'M12.L2 -> M38.L1',
      'M14.L1 -> M14.L2',
      'M22.L1 -> M22.L2',
      'M25.L1 -> M26',
    ]);
  });
});
