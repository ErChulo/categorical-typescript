import type { AnnotationRole, LocalizedText } from '@ct/course-core';

/** A fictional requirement of this course (2026-12-25). It is not the rule of a real plan. */
export const WORKBENCH_EXAMPLE: {
  readonly title: LocalizedText;
  readonly requirement: LocalizedText;
  readonly annotations: readonly { readonly role: AnnotationRole; readonly term: LocalizedText }[];
} = {
  title: { en: 'Example: start of a pension', es: 'Ejemplo: inicio de una pensión' },
  requirement: {
    en: 'Fictional rule: a member can start a pension when the age is 65 or more and the years of service are 5 or more.',
    es: 'Regla ficticia: un miembro puede iniciar una pensión cuando la edad es 65 o más y los años de servicio son 5 o más.',
  },
  annotations: [
    { role: 'entity', term: { en: 'member', es: 'miembro' } },
    { role: 'attribute', term: { en: 'age', es: 'edad' } },
    { role: 'attribute', term: { en: 'years of service', es: 'años de servicio' } },
    { role: 'predicate', term: { en: 'can start a pension', es: 'puede iniciar una pensión' } },
  ],
};
