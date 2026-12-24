import { describe, expect, it } from 'vitest';
import type { CourseModule } from './curriculum.ts';
import {
  INSTRUCTIONAL_ELEMENTS,
  LESSON_SCHEMA_VERSION,
  migrateLessonV2ToV3,
  migrateLessonV4ToV5,
  parseLessonContent,
  validateLessonSet,
  type LessonContent,
} from './content.ts';

const plannedContract = (): Record<string, { status: 'planned' }> =>
  Object.fromEntries(INSTRUCTIONAL_ELEMENTS.map((element) => [element, { status: 'planned' }])) as Record<
    string,
    { status: 'planned' }
  >;

const presentContract = (): Record<string, { status: 'present'; evidence: string }> =>
  Object.fromEntries(
    INSTRUCTIONAL_ELEMENTS.map((element) => [element, { status: 'present', evidence: 'The lesson has this element.' }]),
  ) as Record<string, { status: 'present'; evidence: string }>;

const base = (): Record<string, unknown> => ({
  schemaVersion: LESSON_SCHEMA_VERSION,
  id: 'M01.L1',
  moduleId: 'M01',
  title: { en: 'Title', es: 'Título' },
  concepts: ['C-SHELL-PATHS'],
  instructionalContract: plannedContract(),
  prerequisites: { modules: [], lessons: [] },
  version: {
    minimum: '7.0.2',
    features: [],
    compilerOptions: [],
    runtime: { node: '>=22.11.0', browser: 'ES2022' },
    compatibility: 'compatible',
    deprecations: [],
  },
  provenance: {
    status: 'pending',
    classification: ['EX-002'],
    origin: 'documented-rule-adaptation',
    domain: null,
    sourceRefs: [],
    adaptationDescription: 'Written from general shell usage; the sources arrive in phase 3.',
    reviewStatus: 'draft',
  },
  objectives: [{ en: 'Learn', es: 'Aprender' }],
  sections: [
    {
      heading: { en: 'Heading', es: 'Encabezado' },
      paragraphs: [{ en: 'Body.', es: 'Cuerpo.' }],
    },
  ],
  example: {
    intro: { en: 'Intro.', es: 'Introducción.' },
    steps: [
      { text: 'pwd', language: 'bash', kind: 'command', comment: { en: 'Prints.', es: 'Muestra.' } },
    ],
    notes: [],
  },
  practice: [
    { id: 'M01.L1.P1', question: { en: 'Why?', es: '¿Por qué?' }, answer: { en: 'Because.', es: 'Porque.' } },
  ],
});

const withProvenance = (patch: Record<string, unknown>): Record<string, unknown> => {
  const raw = base();
  raw.provenance = { ...(raw.provenance as Record<string, unknown>), ...patch };
  return raw;
};

const lesson = (): LessonContent => {
  const result = parseLessonContent(base());
  if (!result.ok) throw new Error(result.errors.map((error) => `${error.field}: ${error.message}`).join('\n'));
  return result.lesson;
};

const parsed = (raw: unknown): LessonContent => {
  const result = parseLessonContent(raw);
  if (!result.ok) throw new Error('fixture must parse');
  return result.lesson;
};

const moduleWith = (authored: boolean, title = { en: 'Title', es: 'Título' }): CourseModule => ({
  id: 'M01',
  phase: 'A',
  baseline: ['01'],
  prerequisites: [],
  title,
  summary: { en: 'Summary', es: 'Resumen' },
  domain: 'tooling',
  lessons: [{ id: 'M01.L1', authored, title }],
});

const codes = (
  lessons: readonly LessonContent[],
  modules: readonly CourseModule[],
  checks = {},
): string[] => validateLessonSet(lessons, modules, checks).map((issue) => issue.code);

const fields = (raw: unknown): string[] => {
  const result = parseLessonContent(raw);
  return result.ok ? [] : result.errors.map((error) => error.field);
};

const withStep = (patch: Record<string, unknown>): Record<string, unknown> => {
  const raw = base();
  const steps = (raw.example as { steps: Record<string, unknown>[] }).steps;
  steps[0] = { ...steps[0], ...patch };
  return raw;
};

const pairAccepted = (language: string, kind: string): boolean =>
  parseLessonContent(withStep({ language, kind })).ok;

describe('instructional contract and concepts', () => {
  it('requires every IC01–IC16 key', () => {
    const raw = base();
    const contract = raw.instructionalContract as Record<string, unknown>;
    delete contract.IC16;
    expect(fields(raw)).toContain('instructionalContract.IC16');
  });

  it('requires evidence on a present element', () => {
    const raw = base();
    (raw.instructionalContract as Record<string, unknown>).IC03 = { status: 'present' };
    expect(fields(raw)).toContain('instructionalContract.IC03.evidence');
  });

  it('rejects evidence on a planned element', () => {
    const raw = base();
    (raw.instructionalContract as Record<string, unknown>).IC03 = {
      status: 'planned',
      evidence: 'not yet',
    };
    expect(fields(raw)).toContain('instructionalContract.IC03.evidence');
  });

  it('rejects a repeated concept id', () => {
    const raw = base();
    raw.concepts = ['C-SHELL-PATHS', 'C-SHELL-PATHS'];
    expect(fields(raw)).toContain('concepts');
  });

  it('migrates version 4 to version 5 with an empty concept list and planned elements', () => {
    const raw = base();
    delete raw.concepts;
    delete raw.instructionalContract;
    raw.schemaVersion = 4;
    const migrated = migrateLessonV4ToV5(raw) as Record<string, unknown>;
    expect(migrated.schemaVersion).toBe(5);
    expect(migrated.concepts).toEqual([]);
    const contract = migrated.instructionalContract as Record<string, { status: string }>;
    expect(Object.keys(contract)).toHaveLength(16);
    expect(contract.IC01?.status).toBe('planned');
  });
});

describe('block language and kind', () => {
  it('accepts each allowed pair', () => {
    expect(pairAccepted('bash', 'command')).toBe(true);
    expect(pairAccepted('powershell', 'command')).toBe(true);
    expect(pairAccepted('typescript', 'code')).toBe(true);
    expect(pairAccepted('javascript', 'code')).toBe(true);
    expect(pairAccepted('json', 'configuration')).toBe(true);
    expect(pairAccepted('jsonc', 'configuration')).toBe(true);
    expect(pairAccepted('text', 'output')).toBe(true);
  });

  it('rejects a command written in TypeScript', () => {
    expect(fields(withStep({ language: 'typescript', kind: 'command' }))).toContain(
      'example.steps.0.language',
    );
  });

  it('rejects a JSON block marked as code', () => {
    expect(fields(withStep({ language: 'json', kind: 'code' }))).toContain('example.steps.0.language');
  });

  it('rejects an unknown language id', () => {
    expect(fields(withStep({ language: 'rust' }))).toContain('example.steps.0.language');
  });

  it('rejects an unknown kind', () => {
    expect(fields(withStep({ kind: 'prose' }))).toContain('example.steps.0.kind');
  });

  it('rejects a block with no language', () => {
    const raw = withStep({});
    const step = (raw.example as { steps: Record<string, unknown>[] }).steps[0];
    delete step?.language;
    expect(fields(raw)).toContain('example.steps.0.language');
  });

  it('accepts an answer that carries a code block', () => {
    const raw = base();
    const item = (raw.practice as Record<string, unknown>[])[0] as Record<string, unknown>;
    item.code = { text: 'pwd', language: 'bash', kind: 'command' };
    expect(parseLessonContent(raw).ok).toBe(true);
  });

  it('rejects an answer code block with a wrong pair', () => {
    const raw = base();
    const item = (raw.practice as Record<string, unknown>[])[0] as Record<string, unknown>;
    item.code = { text: 'const a = 1;', language: 'typescript', kind: 'command' };
    expect(fields(raw)).toContain('practice.0.code.language');
  });

  it('rejects a block with no kind', () => {
    const raw = withStep({});
    const step = (raw.example as { steps: Record<string, unknown>[] }).steps[0];
    delete step?.kind;
    expect(fields(raw)).toContain('example.steps.0.kind');
  });
});

describe('migrateLessonV2ToV3', () => {
  const v2 = (): Record<string, unknown> => {
    const raw = base();
    raw.schemaVersion = 2;
    raw.example = {
      intro: { en: 'Intro.', es: 'Introducción.' },
      steps: [{ command: 'pwd', comment: { en: 'Prints.', es: 'Muestra.' } }],
      notes: [],
    };
    return raw;
  };

  it('turns every v2 command into an exact bash command block', () => {
    expect(migrateLessonV2ToV3(v2())).toEqual({ ...base(), schemaVersion: 3 });
  });

  it('leaves a version 3 document unchanged, so a second call is a no-op', () => {
    const v3 = base();
    expect(migrateLessonV2ToV3(v3)).toEqual(v3);
  });
});

describe('parseLessonContent', () => {
  it('accepts a version 3 lesson', () => {
    expect(parseLessonContent(base()).ok).toBe(true);
  });

  it('rejects an unknown schema version', () => {
    const raw = { ...base(), schemaVersion: 1 };
    expect(fields(raw)).toContain('schemaVersion');
  });

  it('accepts a visual block and refuses one with an impossible range', () => {
    const raw = base();
    raw.visual = {
      kind: 'composition',
      title: { en: 'Compose', es: 'Compón' },
      caption: { en: 'Two steps.', es: 'Dos pasos.' },
      model: { min: 0, max: 20, initial: 5, factor: 2, offset: 10 },
    };
    expect(parseLessonContent(raw).ok).toBe(true);

    (raw.visual as { model: Record<string, unknown> }).model.min = 30;
    expect(fields(raw)).toContain('visual.model.min');
  });

  it('rejects a missing Spanish text', () => {
    const raw = base();
    (raw.title as { en: string; es: string }).es = '';
    expect(parseLessonContent(raw).ok).toBe(false);
  });

  it('rejects text that holds only spaces', () => {
    const raw = base();
    (raw.title as { en: string; es: string }).es = '   ';
    expect(fields(raw)).toContain('title.es');
  });

  it('rejects an unknown key', () => {
    expect(parseLessonContent({ ...base(), extra: true }).ok).toBe(false);
  });

  it('rejects an empty practice list', () => {
    expect(parseLessonContent({ ...base(), practice: [] }).ok).toBe(false);
  });

  it('rejects a lesson id with a leading zero', () => {
    expect(parseLessonContent({ ...base(), id: 'M01.L01' }).ok).toBe(false);
  });

  it('rejects a missing version block', () => {
    const raw = base();
    delete raw.version;
    expect(fields(raw)).toContain('version');
  });

  it('rejects a version that is not exact', () => {
    const raw = base();
    (raw.version as Record<string, unknown>).minimum = '7.x';
    expect(fields(raw)).toContain('version.minimum');
  });

  it('rejects a practice id that does not belong to the lesson', () => {
    const raw = base();
    raw.practice = [
      { id: 'M02.L1.P1', question: { en: 'Why?', es: '¿Por qué?' }, answer: { en: 'Because.', es: 'Porque.' } },
    ];
    expect(fields(raw)).toContain('practice.0.id');
  });

  it('rejects two questions with the same id', () => {
    const raw = base();
    const item = (raw.practice as unknown[])[0];
    raw.practice = [item, item];
    expect(fields(raw)).toContain('practice');
  });

  it('rejects a lesson that requires itself', () => {
    const raw = base();
    (raw.prerequisites as Record<string, unknown>).lessons = ['M01.L1'];
    expect(fields(raw)).toContain('prerequisites.lessons');
  });

  it('reports a lesson with no concept', () => {
    const raw = base();
    raw.concepts = [];
    expect(codes([parsed(raw)], [moduleWith(true)])).toContain('NO_CONCEPTS');
  });

  it('reports an unknown concept when the registry is given', () => {
    const raw = base();
    raw.concepts = ['C-GONE'];
    expect(
      codes([parsed(raw)], [moduleWith(true)], {
        concepts: [{ id: 'C-SHELL-PATHS', introducedIn: 'M01.L1' }],
      }),
    ).toContain('UNKNOWN_CONCEPT');
  });

  it('reports a concept introduced after the lesson', () => {
    const second: Record<string, unknown> = {
      ...base(),
      id: 'M01.L2',
      title: { en: 'Second', es: 'Segundo' },
    };
    second.practice = [
      { id: 'M01.L2.P1', question: { en: 'Why?', es: '¿Por qué?' }, answer: { en: 'Because.', es: 'Porque.' } },
    ];
    expect(
      codes(
        [parsed(base()), parsed(second)],
        [
          {
            ...moduleWith(true),
            lessons: [
              { id: 'M01.L1', authored: true, title: { en: 'Title', es: 'Título' } },
              { id: 'M01.L2', authored: true, title: { en: 'Second', es: 'Segundo' } },
            ],
          },
        ],
        { concepts: [{ id: 'C-SHELL-PATHS', introducedIn: 'M01.L2' }] },
      ),
    ).toContain('CONCEPT_ORDER');
  });

  it('accepts an exercise with a matching language and kind', () => {
    const raw = base();
    raw.exercise = {
      id: 'M01.L1.E1',
      prompt: { en: 'Write the command.', es: 'Escribe el comando.' },
      starter: 'pwd\n',
      language: 'bash',
      kind: 'command',
    };
    expect(parseLessonContent(raw).ok).toBe(true);
  });

  it('rejects an exercise whose id belongs to another lesson', () => {
    const raw = base();
    raw.exercise = {
      id: 'M01.L2.E1',
      prompt: { en: 'Write.', es: 'Escribe.' },
      starter: '',
      language: 'bash',
      kind: 'command',
    };
    expect(fields(raw)).toContain('exercise.id');
  });

  it('rejects an exercise with a wrong pair', () => {
    const raw = base();
    raw.exercise = {
      id: 'M01.L1.E1',
      prompt: { en: 'Write.', es: 'Escribe.' },
      starter: '',
      language: 'json',
      kind: 'command',
    };
    expect(fields(raw)).toContain('exercise.language');
  });

  it('accepts grading on a command exercise', () => {
    const raw = base();
    raw.exercise = {
      id: 'M01.L1.E1',
      prompt: { en: 'Write.', es: 'Escribe.' },
      starter: '',
      language: 'bash',
      kind: 'command',
      grading: { steps: [{ accepts: ['pwd'] }, { accepts: ['ls', 'ls -1'] }] },
    };
    expect(parseLessonContent(raw).ok).toBe(true);
  });

  it('rejects grading on an exercise that is not a command', () => {
    const raw = base();
    raw.exercise = {
      id: 'M01.L1.E1',
      prompt: { en: 'Write.', es: 'Escribe.' },
      starter: '',
      language: 'typescript',
      kind: 'code',
      grading: { steps: [{ accepts: ['const n = 1;'] }] },
    };
    expect(fields(raw)).toContain('exercise.grading');
  });

  it('rejects one accepted form in two steps', () => {
    const raw = base();
    raw.exercise = {
      id: 'M01.L1.E1',
      prompt: { en: 'Write.', es: 'Escribe.' },
      starter: '',
      language: 'bash',
      kind: 'command',
      grading: { steps: [{ accepts: ['pwd'] }, { accepts: ['pwd', 'ls'] }] },
    };
    expect(fields(raw)).toContain('exercise.grading.steps.1.accepts.0');
  });

  it('rejects an accepted answer with two commands or an open quote', () => {
    const two = base();
    two.exercise = {
      id: 'M01.L1.E1',
      prompt: { en: 'Write.', es: 'Escribe.' },
      starter: '',
      language: 'bash',
      kind: 'command',
      grading: { steps: [{ accepts: ['pwd\nls'] }] },
    };
    expect(fields(two)).toContain('exercise.grading.steps.0.accepts.0');

    const open = base();
    open.exercise = {
      id: 'M01.L1.E1',
      prompt: { en: 'Write.', es: 'Escribe.' },
      starter: '',
      language: 'bash',
      kind: 'command',
      grading: { steps: [{ accepts: ['touch "notes.txt'] }] },
    };
    expect(fields(open)).toContain('exercise.grading.steps.0.accepts.0');
  });
});

describe('provenance rules', () => {
  it('accepts a pending draft with no source', () => {
    expect(parseLessonContent(base()).ok).toBe(true);
  });

  it('rejects a verified item with no source reference', () => {
    expect(fields(withProvenance({ status: 'verified', reviewStatus: 'verified' }))).toContain('provenance.sourceRefs');
  });

  it('accepts a verified item with a source reference and every IC element', () => {
    const raw = withProvenance({
      status: 'verified',
      reviewStatus: 'verified',
      sourceRefs: [
        { sourceId: 'SRC-BASH-MANUAL', locator: 'Shell Grammar, Simple Commands', supportedClaim: 'A command is a word and its arguments.' },
      ],
    });
    raw.instructionalContract = presentContract();
    expect(parseLessonContent(raw).ok).toBe(true);
  });

  it('rejects a verified item with a planned IC element', () => {
    const raw = withProvenance({
      status: 'verified',
      reviewStatus: 'verified',
      sourceRefs: [
        { sourceId: 'SRC-BASH-MANUAL', locator: 'Shell Grammar, Simple Commands', supportedClaim: 'A command is a word and its arguments.' },
      ],
    });
    const contract = raw.instructionalContract as Record<string, unknown>;
    contract.IC06 = { status: 'planned' };
    expect(fields(raw)).toContain('instructionalContract.IC06');
  });

  it('rejects a pending item that is marked verified', () => {
    expect(fields(withProvenance({ reviewStatus: 'verified' }))).toContain('provenance.reviewStatus');
  });

  it('rejects a blocked item that is not marked blocked', () => {
    expect(fields(withProvenance({ status: 'blocked' }))).toContain('provenance.reviewStatus');
  });

  it('rejects EX-001 with a non-official origin', () => {
    expect(fields(withProvenance({ classification: ['EX-001'], origin: 'original' }))).toContain('provenance.origin');
  });

  it('rejects EX-004 without a domain', () => {
    expect(fields(withProvenance({ classification: ['EX-004'], origin: 'original' }))).toContain('provenance.domain');
  });

  it('accepts EX-004 with an approved domain', () => {
    const raw = withProvenance({ classification: ['EX-004'], origin: 'original', domain: 'pensions' });
    expect(parseLessonContent(raw).ok).toBe(true);
  });

  it('rejects a domain on an exercise that is not EX-004', () => {
    expect(fields(withProvenance({ domain: 'pensions' }))).toContain('provenance.domain');
  });

  it('rejects an unknown domain', () => {
    const raw = withProvenance({ classification: ['EX-004'], origin: 'original', domain: 'astrology' });
    expect(fields(raw)).toContain('provenance.domain');
  });
});

describe('validateLessonSet', () => {
  it('accepts a lesson that matches the curriculum', () => {
    expect(codes([lesson()], [moduleWith(true)])).toEqual([]);
  });

  it('reports authored lessons without content', () => {
    expect(codes([], [moduleWith(true)])).toContain('CONTENT_MISSING');
  });

  it('reports content for a lesson marked not authored', () => {
    expect(codes([lesson()], [moduleWith(false)])).toContain('NOT_AUTHORED');
  });

  it('reports a title that differs from the curriculum', () => {
    const modules = [moduleWith(true, { en: 'Other', es: 'Otro' })];
    expect(codes([lesson()], modules)).toContain('TITLE_MISMATCH');
  });

  it('reports an unknown module', () => {
    expect(codes([lesson()], [{ ...moduleWith(true), id: 'M02' }])).toContain('UNKNOWN_MODULE');
  });

  it('reports a lesson id that the module does not list', () => {
    expect(codes([lesson()], [{ ...moduleWith(true), lessons: [] }])).toContain('UNKNOWN_LESSON');
  });

  it('reports a lesson id that does not match its module', () => {
    const raw = { ...base(), moduleId: 'M02' };
    expect(codes([parsed(raw)], [moduleWith(true)])).toContain('MODULE_MISMATCH');
  });

  it('reports two files with the same lesson id', () => {
    expect(codes([lesson(), lesson()], [moduleWith(true)])).toContain('DUPLICATE_CONTENT');
  });

  it('reports a minimum version that is newer than the release', () => {
    expect(codes([lesson()], [moduleWith(true)], { targetVersion: '7.0.1' })).toContain('VERSION_MISMATCH');
  });

  it('reports a newer major minimum than the release', () => {
    expect(codes([lesson()], [moduleWith(true)], { targetVersion: '6.9.9' })).toContain('VERSION_MISMATCH');
  });

  it('accepts a minimum version that matches the release', () => {
    expect(codes([lesson()], [moduleWith(true)], { targetVersion: '7.0.2' })).toEqual([]);
  });

  it('accepts a minimum version that is older than the release', () => {
    expect(codes([lesson()], [moduleWith(true)], { targetVersion: '7.1.0' })).toEqual([]);
  });

  it('reports a feature that the inventory does not list', () => {
    const raw = base();
    (raw.version as Record<string, unknown>).features = ['teleportation'];
    expect(codes([parsed(raw)], [moduleWith(true)], { features: ['generics'] })).toContain('UNKNOWN_FEATURE');
  });

  it('reports an unknown prerequisite module', () => {
    const raw = base();
    (raw.prerequisites as Record<string, unknown>).modules = ['M99'];
    expect(codes([parsed(raw)], [moduleWith(true)])).toContain('UNKNOWN_PREREQUISITE');
  });

  it('reports an unknown prerequisite lesson', () => {
    const raw = base();
    (raw.prerequisites as Record<string, unknown>).lessons = ['M01.L9'];
    expect(codes([parsed(raw)], [moduleWith(true)])).toContain('UNKNOWN_PREREQUISITE');
  });

  it('reports a prerequisite lesson that comes later', () => {
    const second: Record<string, unknown> = { ...base(), id: 'M01.L2', title: { en: 'Second', es: 'Segundo' } };
    second.prerequisites = { modules: [], lessons: ['M01.L1'] };
    second.practice = [
      { id: 'M01.L2.P1', question: { en: 'Why?', es: '¿Por qué?' }, answer: { en: 'Because.', es: 'Porque.' } },
    ];
    const modules: CourseModule[] = [
      {
        ...moduleWith(true),
        lessons: [
          { id: 'M01.L2', authored: true, title: { en: 'Second', es: 'Segundo' } },
          { id: 'M01.L1', authored: true, title: { en: 'Title', es: 'Título' } },
        ],
      },
    ];
    expect(codes([lesson(), parsed(second)], modules)).toContain('PREREQUISITE_ORDER');
  });
});

describe('section figures', () => {
  const figure = () => ({
    caption: { en: 'Caption.', es: 'Leyenda.' },
    diagram: {
      schemaVersion: 1,
      kind: 'commutative-diagram',
      id: 'triangle',
      title: 'Triangle',
      objects: ['a', 'b', 'c'].map((id) => ({ id, label: id.toUpperCase() })),
      arrows: [
        { id: 'f', label: 'f', from: 'a', to: 'b' },
        { id: 'g', label: 'g', from: 'b', to: 'c' },
        { id: 'h', label: 'h', from: 'a', to: 'c' },
      ],
      equations: [{ id: 'e', statement: 'g ∘ f = h', left: ['f', 'g'], right: ['h'] }],
      layout: { nodes: ['a', 'b', 'c'].map((id, x) => ({ id, x, y: 0 })) },
    },
    values: { a: '1' } as Record<string, string>,
    check: {
      question: { en: 'Which?', es: '¿Cuál?' },
      options: [true, false].map((correct) => ({
        text: { en: 'One', es: 'Uno' },
        correct,
        feedback: { en: 'Because.', es: 'Porque.' },
      })),
    },
  });
  const withFigure = (change: (value: ReturnType<typeof figure>) => void) => {
    const raw = base();
    const value = figure();
    change(value);
    (raw.sections as Record<string, unknown>[])[0]!.figure = value;
    return parseLessonContent(raw).ok;
  };

  it('accepts a complete figure', () => {
    expect(withFigure(() => {})).toBe(true);
  });

  const differs = (rightValue: string) => (value: ReturnType<typeof figure>) =>
    Object.assign(value, {
      differs: {
        left: value.diagram.equations[0]!.left,
        right: value.diagram.equations[0]!.right,
        leftValue: '1',
        rightValue,
      },
      diagram: { ...value.diagram, kind: 'directed-graph', equations: [] },
    });

  it('accepts a counterexample with two paths and two values', () => {
    expect(withFigure(differs('2'))).toBe(true);
    expect(withFigure(differs('1'))).toBe(false);
  });

  it.each<[string, (value: ReturnType<typeof figure>) => void]>([
    ['an equation between paths that do not meet', (v) => (v.diagram.equations[0]!.right = ['g'])],
    ['an object with no position', (v) => v.diagram.layout.nodes.pop()],
    ['two objects in one position', (v) => (v.diagram.layout.nodes[1]!.x = 0)],
    ['a position between two cells', (v) => (v.diagram.layout.nodes[1]!.x = 0.5)],
    ['a value for an unknown object', (v) => (v.values = { z: '1' })],
    ['money without a unit', (v) => Object.assign(v, { money: ['a'] })],
    ['money without a value', (v) => Object.assign(v, { money: ['b'], unit: { en: 'Cents.', es: 'Céntimos.' } })],
    ['two correct options', (v) => (v.check.options[1]!.correct = true)],
    ['no correct option', (v) => (v.check.options[0]!.correct = false)],
  ])('refuses %s', (_, change) => {
    expect(withFigure(change)).toBe(false);
  });
});

describe('section charts', () => {
  const text = { en: 'One', es: 'Uno' };
  const option = (correct: boolean) => ({ text, correct, feedback: text });
  const words = { caption: text, input: text, start: 1, check: { question: text, options: [option(true), option(false)] } };
  const timeline = { ...words, kind: 'service-timeline', max: 8, bands: [0, 3].map((from) => ({ from, label: text })) };
  const steps = { ...words, kind: 'vesting-steps', max: 8, call: 'f', bands: [0, 3].map((from) => ({ from, percent: from })) };
  const cash = {
    ...words,
    kind: 'cash-flow',
    unit: text,
    whole: text,
    part: text,
    none: text,
    periods: [
      { whole: 100, part: 5 },
      { whole: 0, part: 0 },
    ],
  };
  const schedule = { ...words, kind: 'schedule', unit: text, tasks: [1, 3].map((seconds) => ({ name: text, seconds })) };
  const accepts = (chart: unknown, extra = {}) => {
    const raw = base();
    Object.assign((raw.sections as Record<string, unknown>[])[0]!, { chart }, extra);
    return parseLessonContent(raw).ok;
  };

  it('accepts a question alone, but not beside a chart that has one', () => {
    expect(accepts(undefined, { predict: words.check })).toBe(true);
    expect(accepts(timeline, { predict: words.check })).toBe(false);
  });

  it('accepts each kind of chart', () => {
    expect([timeline, steps, cash, schedule].map((chart) => accepts(chart))).toEqual([true, true, true, true]);
  });

  it.each<[string, unknown]>([
    ['bands that do not start at 0', { ...timeline, bands: timeline.bands.slice(1).concat({ from: 5, label: text }) }],
    ['bands that go down', { ...steps, bands: [0, 5, 3].map((from) => ({ from, percent: 0 })) }],
    ['a band after the end of the axis', { ...steps, max: 3 }],
    ['a start after the end of the axis', { ...timeline, start: 9 }],
    ['a start with no period', { ...cash, start: 3 }],
    ['a part larger than its whole', { ...cash, periods: [cash.periods[0], { whole: 0, part: 1 }] }],
    ['periods with no amount', { ...cash, periods: [cash.periods[1], cash.periods[1]] }],
    ['a limit larger than the number of tasks', { ...schedule, start: 3 }],
    ['a permitted limit larger than the number of tasks', { ...schedule, permitted: 3 }],
    ['an unknown kind', { ...cash, kind: 'pie' }],
  ])('refuses %s', (_, chart) => {
    expect(accepts(chart)).toBe(false);
  });
});

describe('statements, tables and evidence', () => {
  const text = { en: 'One', es: 'Uno' };
  const withSection = (extra: Record<string, unknown>) => {
    const raw = base();
    Object.assign((raw.sections as Record<string, unknown>[])[0]!, extra);
    return parseLessonContent(raw).ok;
  };
  const law = { kind: 'law', name: text, formula: 'f ∘ id = f', meaning: text };

  it('accepts a law with a formula and a definition without one', () => {
    const { formula: _, ...definition } = { ...law, kind: 'definition' };
    expect(withSection({ statements: [law, definition] })).toBe(true);
    expect(withSection({ statements: [{ ...definition, kind: 'law' }] })).toBe(false);
  });

  it('accepts a table only with complete rows', () => {
    const table = (rows: unknown[][]) => ({ table: { caption: text, columns: [text, text], rows } });
    expect(withSection(table([[text, text], [text, text]]))).toBe(true);
    expect(withSection(table([[text, text], [text]]))).toBe(false);
  });

  it('needs one evidence kind for each paragraph', () => {
    const paragraphs = [text, text];
    expect(withSection({ paragraphs, evidence: ['compiler', 'limits'] })).toBe(true);
    expect(withSection({ paragraphs, evidence: ['compiler'] })).toBe(false);
    expect(withSection({ paragraphs, evidence: ['compiler', 'opinion'] })).toBe(false);
  });
});
