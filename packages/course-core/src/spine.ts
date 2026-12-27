/**
 * The functional-modeling path of ADR 0032: twelve questions, each answered by whole modules.
 * The order is not the course order. `apps/web/src/content/spine.test.ts` checks that no lesson
 * needs a lesson that comes later. Pure data.
 */

export interface SpineStep {
  readonly id: string;
  readonly question: { readonly en: string; readonly es: string };
  readonly moduleIds: readonly string[];
}

/** Terminal, packages, compiler and first test. The path assumes them. */
export const SPINE_SETUP: readonly string[] = ['M01', 'M02', 'M03', 'M04'];

const step = (id: string, en: string, es: string, ...moduleIds: string[]): SpineStep => ({
  id,
  question: { en, es },
  moduleIds,
});

export const SPINE: readonly SpineStep[] = [
  step('S01', 'What values can this name hold?', '¿Qué valores puede tener este nombre?', 'M05', 'M06'),
  step('S02', 'Which rule takes which input to which output?', '¿Qué regla lleva cada entrada a cada salida?', 'M07'),
  step('S03', 'How do two rules become one?', '¿Cómo se unen dos reglas en una?', 'M08'),
  step('S04', 'How does a sentence become a condition?', '¿Cómo se convierte una frase en una condición?', 'M09'),
  step('S05', 'How do I build new types from types?', '¿Cómo construyo tipos nuevos a partir de tipos?', 'M10', 'M11', 'M12', 'M13', 'M14', 'M15', 'M16'),
  step('S06', 'How do I write the algorithm once?', '¿Cómo escribo el algoritmo una sola vez?', 'M17'),
  step('S07', 'How do many results become one?', '¿Cómo se convierten muchos resultados en uno?', 'M21', 'M22', 'M23'),
  step('S08', 'How do I report every error?', '¿Cómo informo todos los errores?', 'M25', 'M28'),
  step('S09', 'What if a step needs the previous result?', '¿Y si un paso necesita el resultado anterior?', 'M26'),
  step('S10', 'How does a type show a failure?', '¿Cómo muestra un tipo un fallo?', 'M38', 'M40'),
  step('S11', 'What did the compiler check, what did tests sample, what is proved?', '¿Qué comprobó el compilador, qué muestrearon las pruebas y qué está demostrado?', 'M33', 'M34', 'M41'),
  step('S12', 'Can one written rule become a tested typed module?', '¿Puede una regla escrita convertirse en un módulo tipado y probado?', 'M36', 'M37'),
];
