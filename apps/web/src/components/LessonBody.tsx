import { useMemo, useState } from 'react';
import type { LessonContent } from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';
import { ExerciseEditor } from '../highlight/ExerciseEditor.tsx';
import { CodeBlock } from '../highlight/CodeBlock.tsx';
import { CompositionLab } from './CompositionLab.tsx';
import { WorkedExample } from './WorkedExample.tsx';
import { LessonTable, Statements } from './Statements.tsx';
import { DiagramFigure, FigureCheck } from './DiagramFigure.tsx';
import { PensionChart } from './PensionChart.tsx';
import { InlineText, LessonLinks } from './InlineText.tsx';
import { lessonLinks } from '../content/lessonLinks.ts';
import { anchorOf, isRule } from './lessonForms.ts';

/**
 * One lesson body, shared by the chapter and the preview. The caller owns the frame:
 * the chapter adds completion and the next lesson, the preview adds its warning.
 */
export function LessonBody({
  content,
  sectionLevel = 3,
}: {
  content: LessonContent;
  /** Section headings sit under the lesson h2 in a chapter and under the h1 in the preview. */
  sectionLevel?: 2 | 3;
}) {
  const { t, lang, pick } = useI18n();
  const links = useMemo(() => lessonLinks(content, lang), [content, lang]);
  const years = content.sections.flatMap(({ chart }) =>
    chart?.kind === 'service-timeline' || chart?.kind === 'vesting-steps' ? [chart] : [],
  );
  const [served, setServed] = useState(years[0]?.start ?? 0);
  // Two charts of the same years show the same member, so one slider moves the two.
  const sameMember =
    years.length > 1 &&
    years.every((chart) => chart.max === years[0]?.max && chart.input.en === years[0]?.input.en);
  const SectionHeading = sectionLevel === 2 ? 'h2' : 'h3';
  const stepCount = content.example.steps.length;
  // The terminal note is true only for shell commands; code examples do not run in a terminal.
  const runsInTerminal = content.example.steps.every((step) => step.language === 'bash');

  return (
    <LessonLinks.Provider value={links}>
      <section className="lesson-section">
        <SectionHeading>{t('chapter.objectives')}</SectionHeading>
        <ul>
          {content.objectives.map((objective, index) => (
            <li key={index}>
              <InlineText text={pick(objective)} />
            </li>
          ))}
        </ul>
      </section>

      {content.sections.map((section, sectionIndex) => (
        <section className="lesson-section" key={sectionIndex}>
          <SectionHeading id={anchorOf(content.id, sectionIndex + 1)} tabIndex={-1}>
            <InlineText text={pick(section.heading)} plain />
          </SectionHeading>
          {section.paragraphs.map((paragraph, index) => {
            const kind = section.evidence?.[index];
            if (kind !== undefined) {
              return (
                <div className="evidence" key={index}>
                  <strong>{t(`evidence.${kind}` as const)}</strong>
                  <p>
                    <InlineText text={pick(paragraph)} />
                  </p>
                </div>
              );
            }
            return (
              <p key={index} className={isRule(paragraph) ? 'rule-text' : undefined}>
                <InlineText text={pick(paragraph)} />
              </p>
            );
          })}
          {section.statements !== undefined && <Statements items={section.statements} />}
          {section.table !== undefined && <LessonTable table={section.table} />}
          {section.figure !== undefined && <DiagramFigure figure={section.figure} />}
          {section.chart !== undefined && (
            <PensionChart
              chart={section.chart}
              shared={sameMember ? { value: served, onChange: setServed } : undefined}
            />
          )}
          {section.predict !== undefined && <FigureCheck check={section.predict} />}
        </section>
      ))}

      {content.visual !== undefined && (
        <CompositionLab visual={content.visual} headingId={anchorOf(content.id, 'composition')} />
      )}

      <WorkedExample
        heading={t('chapter.example')}
        headingId={anchorOf(content.id, 'example')}
        level={SectionHeading}
        captions={{
          command: runsInTerminal ? null : t('example.terminal'),
          saveAs: t('example.saveAs'),
          test: t('example.test'),
          simple: t('example.simple'),
          error: t('example.error'),
        }}
        intro={pick(content.example.intro)}
        note={
          runsInTerminal
            ? `${t('chapter.fiction')} ${t('chapter.terminalNote')}`
            : t('chapter.fiction')
        }
        steps={content.example.steps.map((step) => ({
          text: step.text,
          language: step.language,
          kind: step.kind,
          comment: pick(step.comment),
        }))}
        notes={content.example.notes.map((note) => pick(note))}
        countLabel={
          stepCount === 1 ? t('chapter.exampleStep') : t('chapter.exampleSteps', { count: stepCount })
        }
        copyLabel={t('chapter.copy')}
        copiedLabel={t('chapter.copied')}
      />

      <section className="lesson-section">
        <SectionHeading id={anchorOf(content.id, 'practice')} tabIndex={-1}>
          {t('chapter.practice')}
        </SectionHeading>
        <ol className="practice">
          {content.practice.map((item, index) => (
            <li key={index}>
              <p>
                <InlineText text={pick(item.question)} />
              </p>
              <details>
                <summary>
                  {t('chapter.showAnswer')}
                  <span className="sr-only">: {pick(item.question)}</span>
                </summary>
                <p className="muted">
                  <InlineText text={pick(item.answer)} />
                </p>
                {item.code !== undefined && (
                  <CodeBlock
                    text={item.code.text}
                    language={item.code.language}
                    kind={item.code.kind}
                    className="answer-code"
                  />
                )}
              </details>
            </li>
          ))}
        </ol>
      </section>

      {content.exercise !== undefined && (
        <ExerciseEditor
          exercise={content.exercise}
          headingId={anchorOf(content.id, 'exercise')}
          level={SectionHeading}
        />
      )}
    </LessonLinks.Provider>
  );
}
