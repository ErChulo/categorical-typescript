import { Link } from 'react-router-dom';
import { resolveSourceRefs, type LessonContent } from '@ct/course-core';
import { SOURCE_SOURCES } from '../content/sources.ts';
import { useI18n } from '../i18n/index.tsx';
import { ExerciseEditor } from '../highlight/ExerciseEditor.tsx';
import { CodeBlock } from '../highlight/CodeBlock.tsx';
import { CompositionLab } from './CompositionLab.tsx';
import { WorkedExample } from './WorkedExample.tsx';
import { LessonTable, Statements } from './Statements.tsx';
import { DiagramFigure } from './DiagramFigure.tsx';
import { InlineText } from './InlineText.tsx';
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
  const SectionHeading = sectionLevel === 2 ? 'h2' : 'h3';
  const stepCount = content.example.steps.length;
  // The terminal note is true only for shell commands; code examples do not run in a terminal.
  const runsInTerminal = content.example.steps.every((step) => step.language === 'bash');

  return (
    <>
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
            <InlineText text={pick(section.heading)} />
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
        </section>
      ))}

      {content.visual !== undefined && (
        <CompositionLab visual={content.visual} headingId={anchorOf(content.id, 'composition')} />
      )}

      <WorkedExample
        heading={t('chapter.example')}
        headingId={anchorOf(content.id, 'example')}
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
        <ExerciseEditor exercise={content.exercise} headingId={anchorOf(content.id, 'exercise')} />
      )}

      {content.provenance.sourceRefs.length > 0 && (
        <section className="lesson-section lesson-sources">
          <SectionHeading>{t('chapter.sources')}</SectionHeading>
          <p className="small muted">{t('chapter.sourcesNote')}</p>
          <ul className="source-ref-list">
            {resolveSourceRefs(content.provenance.sourceRefs, SOURCE_SOURCES).map(
              ({ sourceId, locator, supportedClaim, source }) => (
                <li key={`${sourceId}|${locator}`}>
                  <p>{supportedClaim}</p>
                  {source === null ? (
                    <p className="warn-text small">
                      {t('chapter.sourceMissing', { id: sourceId })}
                    </p>
                  ) : (
                    <>
                      <p className="small muted">
                        {source.publisher} · {source.title} · {source.section} ({source.version})
                      </p>
                      <p className="small">
                        <Link to={`/${lang}/sources#source-${source.id}`}>
                          {t('chapter.sourcePanel')}
                        </Link>
                        {' · '}
                        <a href={source.url} target="_blank" rel="noreferrer noopener">
                          {t('sources.officialLink')}
                        </a>
                      </p>
                    </>
                  )}
                </li>
              ),
            )}
          </ul>
          <p className="small muted">
            {t('chapter.sourcesAdaptation')}: {content.provenance.adaptationDescription}
          </p>
        </section>
      )}
    </>
  );
}
