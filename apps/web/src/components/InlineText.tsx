import type { ReactNode } from 'react';

/** Mathematics uses these signs, and the course code does not. A code span with one is a formula. */
const MATH_SIGN = /[∘×≅→∅⋆∀∃ιπ≤⊕•]|\b[A-Za-z|]\^|\d\^|\^\||\bid_[A-Z]\b|\|[A-Z]\|/;
/** These parts show that a span is TypeScript, also when it has an arrow or a bar. */
const CODE_SIGN = /=>|[{};`]|===|\b(?:type|const|return)\b/;

/** A span such as `math:map(id) = id` is a formula that has no special sign. */
const MARK = 'math:';

export const isFormula = (text: string): boolean =>
  text.startsWith(MARK) || (MATH_SIGN.test(text) && !CODE_SIGN.test(text));

/**
 * Show `B^A` with a raised A and `id_A` with a lowered A. The hidden sign stays in the text, so a
 * screen reader and a copy still get `B^A`.
 */
function formula(text: string): ReactNode[] {
  return text.split(/(\^\|[^|]+\||\^\([^)]+\)|\^\w+|(?<=\bid)_[A-Z]\b)/).map((part, index) => {
    if (index % 2 === 0) return part;
    const Mark = part.startsWith('^') ? 'sup' : 'sub';
    return (
      <Mark key={index}>
        <span className="sr-only">{part.charAt(0)}</span>
        {part.slice(1)}
      </Mark>
    );
  });
}

export function Formula({ text }: { text: string }) {
  return <span className="inline-math">{formula(text.startsWith(MARK) ? text.slice(MARK.length) : text)}</span>;
}

/** Show text from the content files. A part between backticks is code or a formula. */
export function InlineText({ text }: { text: string }) {
  return text.split(/(``.+?``|`[^`]+`)/s).map((part, index) => {
    if (index % 2 === 0) return part;
    const inner = part.startsWith('``') ? part.slice(2, -2).trim() : part.slice(1, -1);
    return isFormula(inner) ? (
      <Formula text={inner} key={index} />
    ) : (
      <code className="inline-code" key={index}>
        {inner}
      </code>
    );
  });
}
