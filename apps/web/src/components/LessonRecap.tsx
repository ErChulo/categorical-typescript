import type { CSSProperties, RefObject } from 'react';
import type { LessonContent } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { PathArrows } from './CoursePath.tsx';
import { InlineText } from './InlineText.tsx';

/**
 * The end of a completed lesson: its objectives as things that the learner can do, and the lesson
 * as one arrow of its module. An arrow composes only when all the lessons before it are complete.
 */
export function LessonRecap({
  content,
  lessons,
  done,
  fresh,
  headingRef,
}: {
  content: LessonContent;
  lessons: readonly LessonContent[];
  done: ReadonlySet<string>;
  /** The learner completed this lesson a moment ago. */
  fresh: boolean;
  headingRef: RefObject<HTMLHeadingElement> | undefined;
}) {
  const { t, pick } = useI18n();
  const open = lessons.findIndex((lesson) => !done.has(lesson.id));
  const composed = (open === -1 ? lessons : lessons.slice(0, open)).map((lesson) => lesson.id);
  const path = [...composed].reverse().join(' ∘ ');
  const titleId = `recap-${content.id}`;

  return (
    <section className="lesson-section lesson-recap" aria-labelledby={titleId}>
      <h3 id={titleId} ref={headingRef} tabIndex={-1}>
        {t('recap.title')}
      </h3>
      <ul>
        {content.objectives.map((objective) => (
          <li key={objective.en}>
            <InlineText text={pick(objective)} />
          </li>
        ))}
      </ul>
      <div className="course-path is-lessons" style={{ '--arrows': lessons.length } as CSSProperties}>
        <PathArrows
          arrows={lessons.map((lesson) => {
            const complete = done.has(lesson.id);
            return {
              id: lesson.id,
              title: pick(lesson.title),
              spoken: t(complete ? 'recap.arrowDone' : 'recap.arrowOpen', {
                lesson: lesson.id,
                title: pick(lesson.title),
              }),
              part: complete ? 1 : 0,
              fresh: fresh && lesson.id === content.id,
            };
          })}
        />
        <p>
          <InlineText
            text={
              open === -1
                ? t('recap.all', { module: content.moduleId, path })
                : composed.includes(content.id)
                  ? t('recap.part', { path })
                  : t('recap.gap', { lesson: content.id, missing: lessons[open]?.id ?? '' })
            }
          />
        </p>
      </div>
    </section>
  );
}
