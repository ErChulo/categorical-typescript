import { Fragment, createContext, useContext, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CODE_SPAN, type TextLink } from '../content/lessonLinks.ts';

/** Mathematics uses these signs, and the course code does not. A code span with one is a formula. */
const MATH_SIGN = /[∘×≅→∅⋆∀∃ιπ≤⊕•]|\b[A-Za-z|]\^|\d\^|\^\||\bid_[A-Z]\b|\|[A-Z]\|/;
/** These parts show that a span is TypeScript, also when it has an arrow or a bar. */
const CODE_SIGN = /=>|[{};`]|===|\b(?:type|const|return)\b/;

/** A span such as `math:map(id) = id` is a formula that has no special sign. */
const MARK = 'math:';

export const isFormula = (text: string): boolean =>
  text.startsWith(MARK) || (MATH_SIGN.test(text) && !CODE_SIGN.test(text));

/** The fallback of the formula font has a very small arrow, so the arrow uses the text font. */
const arrows = (text: string): ReactNode =>
  text.includes('→')
    ? text.split(/(→)/).map((part, index) =>
        part === '→' ? (
          <span className="math-arrow" key={index}>
            →
          </span>
        ) : (
          part
        ),
      )
    : text;

/**
 * Show `B^A` with a raised A and `id_A` with a lowered A. The hidden sign stays in the text, so a
 * screen reader and a copy still get `B^A`.
 */
function formula(text: string): ReactNode[] {
  return text.split(/(\^\|[^|]+\||\^\([^)]+\)|\^\w+|(?<=\bid)_[A-Z]\b)/).map((part, index) => {
    if (index % 2 === 0) return arrows(part);
    const Mark = part.startsWith('^') ? 'sup' : 'sub';
    return (
      <Mark key={index}>
        <span className="sr-only">{part.charAt(0)}</span>
        {part.slice(1)}
      </Mark>
    );
  });
}

/** A formula of this length fits on one line of a phone, so it does not break. */
const SHORT = 20;

export function Formula({ text }: { text: string }) {
  const shown = text.startsWith(MARK) ? text.slice(MARK.length) : text;
  return (
    <span className={shown.length <= SHORT ? 'inline-math is-short' : 'inline-math'}>{formula(shown)}</span>
  );
}

/** The links of the lesson around a text. Outside a lesson there are none. */
export const LessonLinks = createContext<((text: string) => readonly TextLink[]) | null>(null);

function withLinks(part: string, offset: number, links: readonly TextLink[]): ReactNode {
  const inside = links.filter(
    (link) => link.start >= offset && link.end <= offset + part.length,
  );
  if (inside.length === 0) return part;
  let at = 0;
  const nodes: ReactNode[] = [];
  for (const link of inside) {
    nodes.push(
      part.slice(at, link.start - offset),
      <Link
        key={link.start}
        to={link.to}
        title={link.title}
        className={link.kind === 'term' ? 'term-link' : undefined}
      >
        {part.slice(link.start - offset, link.end - offset)}
      </Link>,
    );
    at = link.end - offset;
  }
  nodes.push(part.slice(at));
  return nodes;
}

/** A new term in a lesson, such as `**functor**`. The text has the marks only outside code. */
const TERM = /(\*\*[^*\s][^*]*\*\*)/;

function withTerms(part: string, offset: number, links: readonly TextLink[]): ReactNode {
  let at = offset;
  return part.split(TERM).map((piece, index) => {
    const start = at;
    at += piece.length;
    return index % 2 === 0 ? (
      <Fragment key={index}>{withLinks(piece, start, links)}</Fragment>
    ) : (
      <strong key={index}>{withLinks(piece.slice(2, -2), start + 2, links)}</strong>
    );
  });
}

/**
 * Show text from the content files. A part between backticks is code or a formula, and a part
 * between double asterisks is a new term in bold.
 */
export function InlineText({ text, plain = false }: { text: string; plain?: boolean }) {
  const linksFor = useContext(LessonLinks);
  const links = plain || linksFor === null ? [] : linksFor(text);
  let offset = 0;
  return text.split(CODE_SPAN).map((part, index) => {
    const start = offset;
    offset += part.length;
    if (index % 2 === 0) return <Fragment key={index}>{withTerms(part, start, links)}</Fragment>;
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
