import { useEffect, useRef, useState, type MouseEvent } from 'react';
import type { BlockKind, BlockLanguage } from '@ct/course-core';
import { CodeBlock } from '../highlight/CodeBlock.tsx';
import { InlineText } from './InlineText.tsx';
import { fileCaption } from './lessonForms.ts';

export interface WorkedStep {
  /** The exact text of the block, as the lesson stores it. */
  readonly text: string;
  readonly language: BlockLanguage;
  readonly kind: BlockKind;
  readonly comment: string;
}

function legacyCopy(text: string): boolean {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.left = '-999px';
  document.body.append(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

function selectCommand(button: HTMLElement): void {
  const code = button.closest('li')?.querySelector('.example-code');
  if (code === null || code === undefined) return;
  const range = document.createRange();
  range.selectNodeContents(code);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

function CopyCommand({
  text,
  label,
  copiedLabel,
}: {
  text: string;
  label: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async (event: MouseEvent<HTMLButtonElement>): Promise<void> => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = legacyCopy(text);
    }
    if (!ok) {
      selectCommand(event.currentTarget);
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      className="copy-button"
      aria-label={`${label}: ${text}`}
      onClick={(event) => {
        void copy(event);
      }}
    >
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}

/** A long block, such as a complete file, takes the full width and has its explanation above. */
const isFile = (step: WorkedStep): boolean => {
  const lines = step.text.split('\n');
  return lines.length > 3 || lines.some((line) => line.length > MAX_SIDE_LINE);
};

/** A longer line does not fit beside its explanation. */
const MAX_SIDE_LINE = 62;

export interface ExampleCaptions {
  /** Null when every step is a command; then the note above the example says so. */
  readonly command: string | null;
  readonly saveAs: string;
  readonly test: string;
  readonly simple: string;
  readonly error: string;
}

/** Says what a block is before the learner reads it: a file, its part in the example, a command. */
function StepCaption({ step, captions }: { step: WorkedStep; captions: ExampleCaptions }) {
  const file = fileCaption(step.text);
  if (file === null) {
    return step.kind === 'command' && captions.command !== null ? (
      <p className="example-caption">{captions.command}</p>
    ) : null;
  }
  return (
    <p className="example-caption">
      <span>
        {captions.saveAs} <span className="mono">{file.name}</span>
      </span>
      {file.role !== 'file' && <span>{captions[file.role]}</span>}
    </p>
  );
}

/** The worked example of a lesson. A command has its explanation beside it, and a file above it. */
export function WorkedExample({
  heading,
  headingId,
  level: Heading = 'h3',
  captions,
  intro,
  note,
  steps,
  notes,
  countLabel,
  copyLabel,
  copiedLabel,
}: {
  heading: string;
  headingId: string;
  /** The preview has no lesson title at level 2, so its parts start there. */
  level?: 'h2' | 'h3';
  captions: ExampleCaptions;
  intro: string;
  note?: string;
  steps: readonly WorkedStep[];
  notes: readonly string[];
  countLabel: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  return (
    <section className="lesson-section worked-example">
      <div className="section-head">
        <Heading id={headingId} tabIndex={-1}>
          {heading}
        </Heading>
        <span className="section-count mono">{countLabel}</span>
      </div>
      <p>
        <InlineText text={intro} />
      </p>
      {note !== undefined && <p className="example-caveat">{note}</p>}

      <ol className="example-steps">
        {steps.map((step, index) => (
          <li className={isFile(step) ? 'example-step is-file' : 'example-step'} key={index}>
            <div className="example-head">
              <span className="example-num" aria-hidden="true">
                {index + 1}.
              </span>
              <StepCaption step={step} captions={captions} />
              <CopyCommand text={step.text} label={copyLabel} copiedLabel={copiedLabel} />
            </div>
            <p className="example-note">
              <InlineText text={step.comment} />
            </p>
            <CodeBlock
              text={step.text}
              language={step.language}
              kind={step.kind}
              className="example-code"
              wrap={false}
            />
          </li>
        ))}
      </ol>

      {notes.length > 0 && (
        <ul className="step-comment">
          {notes.map((item, index) => (
            <li key={index}>
              <InlineText text={item} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
