/** One place in a text that names a lesson or a module, for example "lesson 23.1" or "módulos 12 y 13". */
export interface CourseRef {
  readonly start: number;
  readonly end: number;
  /** `M23`. */
  readonly moduleId: string;
  /** `M23.L1`, or null when the text names the module only. */
  readonly lessonId: string | null;
}

const NAMED =
  /\b(?:lessons?|modules?|lecci[oó]n(?:es)?|m[oó]dulos?) \d{1,2}(?:\.\d)?(?:(?:, | and | y )\d{1,2}(?:\.\d)?)*/giu;
const NUMBER = /(\d{1,2})(?:\.(\d))?/g;

/** Find each lesson and module that a text names. The first of a list includes its word. */
export function courseRefs(text: string): readonly CourseRef[] {
  return [...text.matchAll(NAMED)].flatMap((match) =>
    [...match[0].matchAll(NUMBER)].map((number, index) => {
      const at = match.index + number.index;
      const moduleId = `M${number[1]!.padStart(2, '0')}`;
      return {
        start: index === 0 ? match.index : at,
        end: at + number[0].length,
        moduleId,
        lessonId: number[2] === undefined ? null : `${moduleId}.L${number[2]}`,
      };
    }),
  );
}
