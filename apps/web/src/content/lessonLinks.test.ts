import { describe, expect, it } from 'vitest';
import { COURSE_MODULES } from '@ct/course-core';
import { LESSONS } from './index.ts';
import { CODE_SPAN, lessonLinks } from './lessonLinks.ts';
import { TERMS, termAnchor } from './glossary.ts';

const lesson = (id: string) => LESSONS.get(id)!;

describe('lesson links', () => {
  it('links a named module and the first use of an earlier term', () => {
    const content = lesson('M25.L1');
    const all = content.sections
      .flatMap((section) => section.paragraphs)
      .flatMap((paragraph) =>
        lessonLinks(content, 'en')(paragraph.en).map((link) => [
          paragraph.en.slice(link.start, link.end),
          link.to,
        ]),
      );
    expect(all).toContainEqual(['module 23', '/en/chapter/M23']);
    expect(all.filter(([, to]) => to === '/en/glossary#term-functor')).toHaveLength(1);
    // The lesson teaches this term, so it does not send the learner away.
    expect(all.some(([, to]) => to === '/en/glossary#term-applicative')).toBe(false);
  });

  it('gives only links that exist, never inside code and never one over another', () => {
    const anchors = new Set(TERMS.map(termAnchor));
    let count = 0;
    for (const content of LESSONS.values()) {
      for (const lang of ['en', 'es'] as const) {
        const links = lessonLinks(content, lang);
        const texts = [
          ...content.sections.flatMap((section) => section.paragraphs),
          ...content.example.steps.map((step) => step.comment),
          ...content.practice.map((item) => item.answer),
        ].map((item) => item[lang]);
        for (const text of texts) {
          let end = 0;
          for (const link of links(text)) {
            count += 1;
            expect(link.start).toBeGreaterThanOrEqual(end);
            end = link.end;
            expect(text.slice(0, link.start).split(CODE_SPAN).length % 2).toBe(1);
            const [path, hash] = link.to.split('#');
            if (link.kind === 'term') expect(anchors.has(hash!), link.to).toBe(true);
            else {
              const module = COURSE_MODULES.find((item) => path!.endsWith(`/chapter/${item.id}`));
              expect(module, link.to).toBeDefined();
              if (hash !== undefined) {
                expect(module!.lessons.map((item) => `lesson-${item.id}`)).toContain(hash);
              }
            }
          }
        }
      }
    }
    expect(count).toBeGreaterThan(100);
  });

  it('has both languages for each term', () => {
    expect(new Set(TERMS.map(termAnchor)).size).toBe(TERMS.length);
    for (const term of TERMS) {
      if (term.find === undefined) continue;
      for (const lang of ['en', 'es'] as const) {
        expect(term.term[lang]).toMatch(new RegExp(`^(?:${term.find[lang]})$`, 'i'));
      }
    }
  });
});
