/**
 * Compare a typed short answer with the accepted answers (ADR 0031).
 *
 * One fact has many correct forms: `7`, `7.0`, `seven`, `7 cents`. The result is `wrong` only
 * when the text clearly states another fact, such as `8` for `7` or `no` for `yes`. Every other
 * difference is `unsure`: this module cannot judge it, so the page lets the learner compare.
 *
 * Pure: no storage, no clock, no network and no language model.
 */

export type AnswerResult = 'match' | 'wrong' | 'unsure' | 'blank';

export interface AnswerSpec {
  readonly answers: readonly string[];
  /** The question text. It says which unit the answer has. */
  readonly prompt?: { readonly en: string; readonly es: string };
  /** A closed question: the answer is the value of one option. */
  readonly options?: readonly { readonly value: string }[] | undefined;
}

const fold = (text: string): string =>
  text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019\u00b4]/g, "'")
    .replace(/[\u201c\u201d\u00ab\u00bb]/g, '"')
    .replace(/[\u2212\u2013]/g, '-')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

// ---------------------------------------------------------------------------------- numbers

const UNIT_WORDS: Readonly<Record<string, number>> = {
  zero: 0, cero: 0, one: 1, uno: 1, una: 1, un: 1, two: 2, dos: 2, three: 3, tres: 3, four: 4,
  cuatro: 4, five: 5, cinco: 5, six: 6, seis: 6, seven: 7, siete: 7, eight: 8, ocho: 8, nine: 9,
  nueve: 9, ten: 10, diez: 10, eleven: 11, once: 11, twelve: 12, doce: 12, thirteen: 13, trece: 13,
  fourteen: 14, catorce: 14, fifteen: 15, quince: 15, sixteen: 16, dieciseis: 16, seventeen: 17,
  diecisiete: 17, eighteen: 18, dieciocho: 18, nineteen: 19, diecinueve: 19, veintiuno: 21,
  veintiun: 21, veintiuna: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25,
  veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29,
};
const TEN_WORDS: Readonly<Record<string, number>> = {
  twenty: 20, veinte: 20, thirty: 30, treinta: 30, forty: 40, cuarenta: 40, fifty: 50,
  cincuenta: 50, sixty: 60, sesenta: 60, seventy: 70, setenta: 70, eighty: 80, ochenta: 80,
  ninety: 90, noventa: 90,
};
/** These words can also be articles, so they count as a number only without digits. */
const ARTICLE_NUMBERS = new Set(['one', 'uno', 'una', 'un']);

/** Words that change what a number says. With one of them, the learner must compare. */
const NUMBER_DOUBT =
  /\b(?:not|no|never|nunca|or|o|about|around|almost|nearly|roughly|casi|unos|unas|more|less|fewer|mas|menos|least|most|over|under|hundred|hundreds|thousand|million|billion|cien|ciento|cientos|mil|millon|millones|dozen|docena|half|medio|media)\b|n't|[<>~≤≥≈]|\d\s?[km]\b/;

const NUMBER_TOKEN = /(?<![\p{L}\d.,])[-+]?\d+(?:[.,' _]\d+)*(?![\d])/gu;

/** Each value that a written number can have: `3,012` is 3012 or 3.012. */
function valuesOf(token: string): number[] {
  const sign = token.startsWith('-') ? -1 : 1;
  const body = token.replace(/^[-+]/, '');
  const values = new Set<number>();
  const groups = body.split(/[.,' _]/);
  if (groups.length === 1) values.add(Number(body));
  else {
    if ((groups[0]?.length ?? 0) <= 3 && groups[0] !== '0' && groups.slice(1).every((group) => group.length === 3)) {
      values.add(Number(groups.join('')));
    }
    const decimal = /^(.*)[.,](\d+)$/.exec(body);
    if (decimal !== null) {
      const whole = decimal[1]!;
      const parts = whole.split(/[.,' _]/);
      if (parts.length === 1 || parts.slice(1).every((group) => group.length === 3)) {
        values.add(Number(`${parts.join('')}.${decimal[2]!}`));
      }
    }
  }
  return [...values].map((value) => sign * value);
}

/** `7 8` is two numbers, but `3 012` can be one. */
function digitTokens(text: string): string[] {
  return (text.match(NUMBER_TOKEN) ?? []).flatMap((token) =>
    valuesOf(token).length > 0 ? [token] : token.split(/[ ,]/).filter((part) => /\d/.test(part)),
  );
}

function wordNumbers(text: string): number[] {
  const words = text.replace(/-/g, ' ').match(/\p{L}+/gu) ?? [];
  const found: number[] = [];
  for (let index = 0; index < words.length; index += 1) {
    const word = words[index]!;
    const ten = Object.hasOwn(TEN_WORDS, word) ? TEN_WORDS[word]! : undefined;
    if (ten !== undefined) {
      const skip = words[index + 1] === 'y' ? 2 : 1;
      const next = words[index + skip];
      const unit = next !== undefined && Object.hasOwn(UNIT_WORDS, next) ? UNIT_WORDS[next]! : 0;
      if (unit > 0 && unit < 10) {
        found.push(ten + unit);
        index += skip;
      } else found.push(ten);
    } else if (Object.hasOwn(UNIT_WORDS, word)) found.push(UNIT_WORDS[word]!);
  }
  return found;
}

/** Units that people confuse. Two units of one row are not the same amount. */
const UNIT_FAMILIES: readonly (readonly RegExp[])[] = [
  [/\bcents?\b|\bcentimos?\b|\bcentavos?\b|¢/, /\beuros?\b|€|\beur\b/, /\bdollars?\b|\bdolar(?:es)?\b|\$/],
  [
    /\bmilliseconds?\b|\bmilisegundos?\b|\bms\b/,
    /\bseconds?\b|\bsegundos?\b|\bsecs?\b|\bs\b/,
    /\bminutes?\b|\bminutos?\b|\bmins?\b/,
    /\bhours?\b|\bhoras?\b/,
    /\bdays?\b|\bdias?\b/,
    /\bweeks?\b|\bsemanas?\b/,
    /\bmonths?\b|\bmes(?:es)?\b/,
    /\byears?\b|\banos?\b/,
  ],
  [/%|\bper ?cent\b|\bpor ciento\b|\bporcentaje\b|\bpercentage\b/],
];

/** True when the answer names a unit that the question does not name. */
function otherUnit(given: string, spec: AnswerSpec): boolean {
  const question = fold(`${spec.prompt?.en ?? ''} ${spec.prompt?.es ?? ''} ${spec.answers.join(' ')}`);
  return UNIT_FAMILIES.some((family) => {
    const asked = family.filter((unit) => unit.test(question));
    const used = family.filter((unit) => unit.test(given.replace(/(\d)(\p{L})/gu, '$1 $2')));
    if (used.length === 0) return false;
    // A percentage is a different number, so the question must ask for one.
    if (family.length === 1) return asked.length === 0;
    return asked.length > 0 && used.some((unit) => !asked.includes(unit));
  });
}

const isNumber = (answer: string): boolean =>
  /^[-+]?\d+(?:[.,' _]\d+)*\s?%?$/.test(fold(answer)) && valuesOf(fold(answer).replace(/\s?%$/, '')).length > 0;

function matchNumber(spec: AnswerSpec, given: string): AnswerResult {
  const values = spec.answers.filter(isNumber).map((answer) => valuesOf(fold(answer).replace(/\s?%$/, '')));
  const single = values.filter((item) => item.length === 1);
  const expected = new Set((single.length > 0 ? single : values).flat());

  // In a calculation such as `3 + 4 = 7`, the answer is after the last equals sign.
  const text = given.includes('=') ? given.slice(given.lastIndexOf('=') + 1).trim() : given;
  if (NUMBER_DOUBT.test(text.replace('por ciento', '%')) || /\d\s*[+*/×÷^]\s*\d/.test(text)) return 'unsure';
  // `once` is 1 time in English and 11 in Spanish.
  if (/\bonce\b/.test(text)) return expected.has(11) && text === 'once' ? 'match' : 'unsure';
  const digits = digitTokens(text);
  const letters = text.match(/\p{L}+/gu) ?? [];
  const words = wordNumbers(
    letters.filter((word) => digits.length === 0 || !ARTICLE_NUMBERS.has(word)).join(' '),
  );
  if (digits.length + words.length !== 1) return 'unsure';
  const found = digits.length === 1 ? valuesOf(digits[0]!) : words;
  if (found.some((value) => expected.has(value))) return otherUnit(text, spec) ? 'unsure' : 'match';
  // `700 cents` can be the same amount as 7 euros, so only a bare number is clearly wrong.
  const bare =
    digits.length === 1
      ? text === digits[0]
      : letters.every(
          (word) => word === 'y' || Object.hasOwn(UNIT_WORDS, word) || Object.hasOwn(TEN_WORDS, word),
        );
  return bare ? 'wrong' : 'unsure';
}

// -------------------------------------------------------------------------------- yes or no

const YES = new Set(['yes', 'y', 'yeah', 'yep', 'si', 's', 'true', 'verdadero', 'verdadera', 'cierto']);
const NO = new Set(['no', 'n', 'nope', 'false', 'falso', 'falsa']);
const BOTH = /\b(?:yes|si|true|no|false)\b\s*(?:,|and|or|y|o|\/)\s*(?:also\s+)?\b(?:yes|si|true|no|false)\b(?!\s+\p{L})|\bdepends?\b|\bmaybe\b|\bquiza|\btal vez\b/u;

const isYesNo = (answer: string): boolean => YES.has(fold(answer)) || NO.has(fold(answer));

function matchYesNo(spec: AnswerSpec, given: string): AnswerResult {
  if (BOTH.test(given)) return 'unsure';
  const expected = spec.answers.some((answer) => YES.has(fold(answer)));
  const words = given.match(/\p{L}+/gu) ?? [];
  const first = words[0] ?? '';
  let said: boolean | null = null;
  // "no es falso" starts with `no` but says yes, so a verb after `no` needs the learner.
  if (YES.has(first)) said = true;
  else if (NO.has(first) && !(first === 'no' && /^no \p{L}/u.test(given))) said = false;
  else if (/^(?:it is|it's|it returns|it gives|es|da|devuelve|the answer is|la respuesta es|=) ?['"`]?(true|yes|false|no|si|verdadero|falso)['"`]?\.?$/.test(given)) {
    said = YES.has(words.at(-1) ?? '');
  }
  if (said === null) return 'unsure';
  return said === expected ? 'match' : 'wrong';
}

// ------------------------------------------------------------------------------------- text

const LEAD =
  /^(?:(?:the answer is|la respuesta es|it is|it's|it returns|it gives|it prints|es|da|devuelve|imprime)\s*:?\s+|=\s*|->\s*)/;
const ARTICLE = /^(?:the|an?|el|la|los|las|un|una)\s+(?=\S)/;

/** One spelling for the differences that never change a short code, path or name. */
function plainText(text: string): string {
  let plain = fold(text).replace(LEAD, '').replace(/["'`]/g, '').trim();
  plain = plain.replace(ARTICLE, '');
  plain = plain.replace(/[;.]+$/, (end) => (plain === end ? end : ''));
  plain = plain.replace(/\s*([,:;(){}[\]<>|&=])\s*/g, '$1');
  plain = plain.replace(/\breadonlyarray<([^<>]+)>/g, 'readonly $1[]').replace(/\barray<([\w-]+)>/g, '$1[]').replace(/ \[\]/g, '[]');
  plain = plain.replace(/^\.\/(?=.)/, '').replace(/(?<=[^/])\/$/, '').replace(/\(\)$/, '');
  return plain.trim();
}

/** True when one edit, or one swap of neighbours, changes `left` into `right`. */
export function oneTypingError(left: string, right: string): boolean {
  if (Math.abs(left.length - right.length) > 1) return false;
  let start = 0;
  while (start < left.length && start < right.length && left[start] === right[start]) start += 1;
  let end = 0;
  while (
    end < left.length - start &&
    end < right.length - start &&
    left.at(-1 - end) === right.at(-1 - end)
  ) end += 1;
  const a = left.slice(start, left.length - end);
  const b = right.slice(start, right.length - end);
  if (a.length <= 1 && b.length <= 1) return true;
  return a.length === 2 && b.length === 2 && a[0] === b[1] && a[1] === b[0];
}

const DIAGNOSTIC = /^(?:error )?(?:ts)?\s?(\d{4,5})$/;

function matchText(spec: AnswerSpec, given: string): AnswerResult {
  const plain = plainText(given);
  const forms = spec.answers.map(plainText);
  if (forms.includes(plain)) return 'match';

  if (spec.answers.every((answer) => /^TS\d+$/i.test(answer))) {
    const code = DIAGNOSTIC.exec(plain)?.[1];
    if (code === undefined) return 'unsure';
    return forms.includes(`ts${code}`) ? 'match' : 'wrong';
  }
  // `too young` for `too-young`, but not `a b` for `a--b`.
  if (forms.some((form) => form.includes('-') && plain.replace(/ /g, '-') === form)) return 'match';
  const words = spec.answers.filter((answer) => /^\p{Ll}{6,}$/u.test(answer)).map(plainText);
  if (words.some((word) => /^\p{L}+$/u.test(plain) && oneTypingError(word, plain))) return 'match';
  return 'unsure';
}

/** Compare one typed answer with one question. */
export function matchAnswer(spec: AnswerSpec, response: string): AnswerResult {
  const given = fold(response);
  if (given === '') return 'blank';
  if (spec.options !== undefined) {
    return spec.answers.some((answer) => fold(answer) === given) ? 'match' : 'wrong';
  }
  if (spec.answers.some((answer) => fold(answer) === given)) return 'match';
  const main = spec.answers[0] ?? '';
  const inner = given.replace(/^["'`]+|["'`]+$/g, '').replace(/[.;!]+$/, '').trim();
  if (isNumber(main)) return matchNumber(spec, inner);
  if (isYesNo(main)) return matchYesNo(spec, inner);
  return matchText(spec, response);
}
