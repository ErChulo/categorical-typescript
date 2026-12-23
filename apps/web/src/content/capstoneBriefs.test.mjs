import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const assessments = JSON.parse(
  readFileSync(new URL('./capstone-assessments.json', import.meta.url), 'utf8'),
).assessments;

const WORDS = {
  en: 'zero one two three four five six seven eight nine ten'.split(' '),
  es: 'cero uno dos tres cuatro cinco seis siete ocho nueve diez'.split(' '),
};

/**
 * Answers that share their text with a rule of the project. The brief must state the rule, and
 * the question asks the learner to choose or apply it.
 */
const NEEDED_BY_THE_BRIEF = {
  'c01-vesting-full-min': 'The vesting table must state every threshold, 300 included.',
  'c02-level-200-basis': 'The brief must name both bases. The answer is one of the two names.',
  'c03-parse-issue-count': 'The record has five known fields. The issue count is also five.',
  'c03-first-error-code': 'The brief must state the rule for each error code.',
  'c06-empty-state-value': 'The brief must state the three values of emptyState.',
};

/** Brief text without the code fences, one statement per item. */
function statements(capstoneId, lang) {
  const url = new URL(`../../../../docs/capstones/${capstoneId}-brief-${lang}.md`, import.meta.url);
  return readFileSync(url, 'utf8')
    .replace(/^```[^\n]*\n[\s\S]*?^```$/gm, '')
    .split(/\n\n|\n(?=\s*(?:[-|]|\d+\.) )/)
    .flatMap((block) => block.replace(/\s+/g, ' ').split(/(?<=\.) (?=[A-Z`¿])/));
}

const flat = (text) => text.toLowerCase().replace(/`/g, '').replace(/, /g, ',');
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function mentions(statement, answer, lang) {
  const text = flat(statement);
  if (new RegExp(`(?<![\\w.,-])${escape(flat(answer))}(?![\\w]|[.,-]\\w)`).test(text)) return true;
  const word = /^\d+$/.test(answer) ? WORDS[lang][Number(answer)] : undefined;
  return word !== undefined && new RegExp(`(?<![\\wáéíóúñ])${word}(?![\\wáéíóúñ])`).test(text);
}

/** The names in backticks that tell which value a question asks for. */
const names = (prompt) => [...prompt.matchAll(/`([^`]+)`/g)].map(([, name]) => name);

function leaks(assessment, lang) {
  const lines = statements(assessment.capstoneId, lang);
  return assessment.parts.flatMap((part) =>
    part.checks.flatMap((check) => {
      if (check.id in NEEDED_BY_THE_BRIEF) return [];
      const distinctive = check.answers[0].length >= 3 && !/^[a-z]+$/.test(check.answers[0]);
      const subject = names(check.prompt[lang]);
      return lines
        .filter(
          (line) =>
            check.answers.some((answer) => mentions(line, answer, lang)) &&
            (distinctive || subject.some((name) => line.includes(name))),
        )
        .map((line) => `${check.id}: ${line.slice(0, 220)}`);
    }),
  );
}

describe('capstone briefs', () => {
  it('covers the twelve capstones', () => {
    expect(assessments.map((item) => item.capstoneId)).toEqual([
      'C01', 'C02', 'C03', 'C04', 'C05', 'C06', 'D01', 'D02', 'D03', 'D04', 'D05', 'D06',
    ]);
  });

  for (const assessment of assessments) {
    for (const lang of ['en', 'es']) {
      it(`${assessment.capstoneId} (${lang}) gives no assessment answer`, () => {
        expect(leaks(assessment, lang)).toEqual([]);
      });
    }
  }
});
