/**
 * Token classes for the code surfaces. The classes carry no colour: every colour is a CSS
 * variable in `styles.css`, set for both themes (ADR 0011 §5). A theme change therefore
 * re-colours the tokens and never rewrites the code.
 */

import { HighlightStyle } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';

export const codeHighlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.operatorKeyword], class: 'tok-keyword' },
  { tag: [t.string, t.special(t.string), t.regexp], class: 'tok-string' },
  { tag: [t.number, t.integer, t.float], class: 'tok-number' },
  { tag: [t.bool, t.null, t.atom, t.self], class: 'tok-atom' },
  { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], class: 'tok-comment' },
  { tag: [t.punctuation, t.bracket, t.squareBracket, t.brace, t.separator], class: 'tok-punctuation' },
  {
    tag: [t.operator, t.compareOperator, t.arithmeticOperator, t.logicOperator, t.definitionOperator],
    class: 'tok-operator',
  },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], class: 'tok-function' },
  { tag: [t.typeName, t.className, t.namespace], class: 'tok-type' },
  { tag: [t.propertyName, t.attributeName], class: 'tok-property' },
  { tag: [t.definition(t.variableName), t.variableName], class: 'tok-variable' },
  { tag: [t.standard(t.variableName), t.standard(t.propertyName)], class: 'tok-standard' },
  { tag: [t.invalid], class: 'tok-invalid' },
]);
