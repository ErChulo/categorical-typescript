// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { LessonExercise } from '@ct/course-core';
import { I18nProvider } from '../i18n/index.tsx';
import { CodeProvider } from '../state/CodeContext.tsx';
import { ExerciseEditor } from './ExerciseEditor.tsx';

const exercise: LessonExercise = {
  id: 'M01.L2.E1',
  prompt: { en: 'Write the commands.', es: 'Escribe los comandos.' },
  starter: '# one command per line\n',
  language: 'bash',
  kind: 'command',
};

const gradedExercise: LessonExercise = {
  ...exercise,
  grading: {
    steps: [
      { accepts: ['mkdir -p practice/03'] },
      { accepts: ['cd practice/03'] },
      { accepts: ['touch notes.txt'] },
      { accepts: ['ls', 'ls -a'] },
    ],
  },
};

let host: HTMLDivElement;
let root: Root;

const flush = async (): Promise<void> => {
  for (let i = 0; i < 3; i += 1) {
    await act(async () => {
      await Promise.resolve();
    });
  }
};

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  localStorage.clear();
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => {
    root.unmount();
  });
  host.remove();
  localStorage.clear();
});

const codeText = (): string =>
  [...host.querySelectorAll('.cm-line')].map((line) => line.textContent ?? '').join('\n');

const storeDraft = (text: string): void => {
  localStorage.setItem(
    'ct.code.v1',
    JSON.stringify({
      schemaVersion: 1,
      drafts: [
        { id: 'M01.L2.E1', text, language: 'bash', kind: 'command', updatedAt: '2026-12-10T10:00:00.000Z' },
      ],
    }),
  );
};

const render = async (value: LessonExercise): Promise<void> => {
  await act(async () => {
    root.render(
      <I18nProvider lang="en">
        <CodeProvider>
          <ExerciseEditor exercise={value} />
        </CodeProvider>
      </I18nProvider>,
    );
  });
  await flush();
};

const checkAnswer = async (): Promise<void> => {
  const button = [...host.querySelectorAll('button')].find(
    (element) => element.textContent === 'Check my answer',
  );
  expect(button).toBeDefined();
  await act(async () => {
    (button as HTMLButtonElement).click();
  });
};

describe('exercise editor', () => {
  it('shows the starter text when no draft is stored', async () => {
    await act(async () => {
      root.render(
        <I18nProvider lang="en">
          <CodeProvider>
            <ExerciseEditor exercise={exercise} />
          </CodeProvider>
        </I18nProvider>,
      );
    });
    await flush();

    expect(codeText()).toBe(exercise.starter);
    expect(host.querySelector('[role="status"]')?.textContent).toBe('Saved');
  });

  it('restores the stored draft, so a reload does not lose the work', async () => {
    localStorage.setItem(
      'ct.code.v1',
      JSON.stringify({
        schemaVersion: 1,
        drafts: [
          {
            id: 'M01.L2.E1',
            text: 'mkdir -p practice/03\ncd practice/03',
            language: 'bash',
            kind: 'command',
            updatedAt: '2026-12-10T10:00:00.000Z',
          },
        ],
      }),
    );

    await act(async () => {
      root.render(
        <I18nProvider lang="en">
          <CodeProvider>
            <ExerciseEditor exercise={exercise} />
          </CodeProvider>
        </I18nProvider>,
      );
    });
    await flush();

    expect(codeText()).toBe('mkdir -p practice/03\ncd practice/03');
  });

  it('checks the stored answer and reports a pass', async () => {
    storeDraft('mkdir -p practice/03\ncd practice/03\ntouch notes.txt\nls -a');
    await render(gradedExercise);

    await checkAnswer();

    expect(host.querySelector('.exercise-result')?.textContent).toContain(
      'Correct. Your commands match the accepted answer.',
    );
    expect(host.querySelector('.exercise-result-list')).toBeNull();
  });

  it('names the line that does not match the answer', async () => {
    storeDraft('mkdir -p practice/03\ncd practice/3\ntouch notes.txt\nls');
    await render(gradedExercise);

    await checkAnswer();

    expect(host.querySelector('.exercise-result')?.textContent).toContain('Not yet. Read these lines.');
    expect(host.querySelector('.exercise-result-list')?.textContent).toContain(
      'Line 2: this is not step 2 of the answer.',
    );
  });

  it('shows the task without an editor when no draft store is present, as the preview needs', async () => {
    await act(async () => {
      root.render(
        <I18nProvider lang="en">
          <ExerciseEditor exercise={exercise} />
        </I18nProvider>,
      );
    });
    await flush();

    expect(host.textContent).toContain('Write the commands.');
    expect(host.textContent).toContain('# one command per line');
    const labels = [...host.querySelectorAll('button')].map((button) => button.textContent);
    expect(labels).not.toContain('Check my answer');
  });

  it('shows no check button when the exercise carries no accepted answers', async () => {
    await render(exercise);
    const labels = [...host.querySelectorAll('button')].map((button) => button.textContent);
    expect(labels).not.toContain('Check my answer');
  });
});
