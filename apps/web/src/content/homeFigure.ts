import type { LessonFigure } from '@ct/course-core';
import type { Lang } from '../i18n/index.tsx';

const LABELS = {
  en: { rule: 'rule', program: 'program', example: 'example', answer: 'answer', write: 'write', run: 'run', choose: 'choose', calculate: 'calculate' },
  es: { rule: 'regla', program: 'programa', example: 'ejemplo', answer: 'respuesta', write: 'escribir', run: 'ejecutar', choose: 'elegir', calculate: 'calcular' },
} as const;

/** The method of the course as one commuting square: a program and a calculation by hand agree. */
export function homeFigure(lang: Lang): LessonFigure {
  const label = LABELS[lang];
  return {
    caption: {
      en: 'Path 1 writes a rule as a program and runs it on an example. Path 2 calculates the same example by hand. When the two answers are equal for each example, the two paths agree: the square commutes.',
      es: 'El camino 1 escribe una regla como programa y lo ejecuta con un ejemplo. El camino 2 calcula el mismo ejemplo a mano. Cuando las dos respuestas son iguales en cada ejemplo, los dos caminos coinciden: el cuadrado conmuta.',
    },
    diagram: {
      schemaVersion: 1,
      kind: 'commutative-diagram',
      id: 'course-idea',
      title: 'From a rule to an answer',
      objects: [
        { id: 'rule', label: label.rule },
        { id: 'program', label: label.program },
        { id: 'example', label: label.example },
        { id: 'answer', label: label.answer },
      ],
      arrows: [
        { id: 'write', label: label.write, from: 'rule', to: 'program' },
        { id: 'run', label: label.run, from: 'program', to: 'answer' },
        { id: 'choose', label: label.choose, from: 'rule', to: 'example' },
        { id: 'calculate', label: label.calculate, from: 'example', to: 'answer' },
      ],
      equations: [
        {
          id: 'e1',
          statement: `${label.run} ∘ ${label.write} = ${label.calculate} ∘ ${label.choose}`,
          left: ['write', 'run'],
          right: ['choose', 'calculate'],
        },
      ],
      layout: {
        nodes: [
          { id: 'rule', x: 0, y: 0 },
          { id: 'program', x: 1, y: 0 },
          { id: 'example', x: 0, y: 1 },
          { id: 'answer', x: 1, y: 1 },
        ],
      },
    },
    check: {
      question: {
        en: 'The two paths give different answers. What do you know?',
        es: 'Los dos caminos dan respuestas distintas. ¿Qué sabes?',
      },
      options: [
        {
          text: { en: 'The program is wrong.', es: 'El programa está mal.' },
          correct: false,
          feedback: {
            en: 'Perhaps. But the calculation by hand can also have the error.',
            es: 'Quizá. Pero el cálculo a mano también puede tener el error.',
          },
        },
        {
          text: { en: 'At least one path has an error.', es: 'Al menos un camino tiene un error.' },
          correct: true,
          feedback: {
            en: 'Examine the two paths, and then the words of the rule. You do this in each module.',
            es: 'Examina los dos caminos y después las palabras de la regla. Haces esto en cada módulo.',
          },
        },
      ],
    },
  };
}
