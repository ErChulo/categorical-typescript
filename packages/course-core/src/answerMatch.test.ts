import { describe, expect, it } from 'vitest';
import { matchAnswer, oneTypingError, type AnswerSpec } from './answerMatch.ts';

const ask = (answers: readonly string[], en = 'How many?', es = '¿Cuántos?'): AnswerSpec => ({
  answers,
  prompt: { en, es },
});
const each = (spec: AnswerSpec, result: string, given: readonly string[]): void => {
  for (const text of given) expect(`${text} → ${matchAnswer(spec, text)}`).toBe(`${text} → ${result}`);
};

describe('a number answer', () => {
  const seven = ask(['7', 'seven', 'siete']);

  it('accepts each form of the same number', () => {
    each(seven, 'match', [
      '7', ' 7 ', '7.0', '7.', '+7', 'seven', 'Seven', 'SIETE', '7 files', '7 archivos', 'seven files',
      '= 7', '3 + 4 = 7', 'x = 7', 'the answer is 7', 'It returns 7.', '`7`', '"7"', 'a total of 7',
    ]);
    each(ask(['3012']), 'match', ['3012', '3,012', '3.012', '3 012', "3'012", '3012.00', '3,012.0']);
    each(ask(['1250000']), 'match', ['1,250,000', '1.250.000', '1 250 000']);
    each(ask(['2.5']), 'match', ['2.5', '2,5', '2.50']);
    each(ask(['-3']), 'match', ['-3', '−3', '= -3']);
    each(ask(['21']), 'match', ['twenty-one', 'twenty one', 'veintiuno', 'veintiún']);
    each(ask(['35']), 'match', ['thirty-five', 'treinta y cinco']);
    each(ask(['1', 'one', 'uno', 'una']), 'match', ['1', 'one', 'un', 'una', 'just one file', '1 file, one']);
  });

  it('calls only another bare number wrong', () => {
    each(seven, 'wrong', ['8', '-7', '70', '7.5', 'eight', 'ocho', '3 + 4 = 8']);
    each(ask(['3012']), 'wrong', ['3013', '3,013', '312']);
  });

  it('never accepts a text that hedges, denies or gives two numbers', () => {
    each(seven, 'unsure', [
      '7 or 8', '7, 8', '7 8', 'seven or eight', 'not 7', 'no es 7', 'about 7', '~7', '> 7', 'more than 7',
      'más de 7', 'at least 7', '7 thousand', '7k', '3 + 4', '7 * 1', 'lots', 'TS7', 'v7', '8 files', 'n7',
    ]);
    each(ask(['1']), 'unsure', ['once']);
    each(ask(['11']), 'match', ['once']);
  });

  it('asks the learner when the unit is not the unit of the question', () => {
    const cents = ask(['700'], 'Give the refund in cents.', 'Da la devolución en céntimos.');
    each(cents, 'match', ['700', '700 cents', '700 céntimos', '700cents']);
    each(cents, 'unsure', ['700 euros', '€700', '7 euros']);
    each(ask(['4'], 'Give the time in seconds.', 'Da el tiempo en segundos.'), 'match', ['4 s', '4s', '4 seconds']);
    each(ask(['4'], 'Give the time in seconds.', 'Da el tiempo en segundos.'), 'unsure', ['4 minutes', '4 horas']);
    each(ask(['5']), 'unsure', ['5%', '5 percent']);
    each(ask(['5'], 'Give the percentage.', 'Da el porcentaje.'), 'match', ['5%', '5 percent', '5 por ciento']);
  });
});

describe('a yes or no answer', () => {
  it('reads the first word and ignores the reason after it', () => {
    each(ask(['yes', 'sí', 'si']), 'match', ['yes', 'Y', 'Yes.', 'yes, because no test fails', 'Sí', 'true', 'verdadero', 'sí, compila']);
    each(ask(['yes', 'sí', 'si']), 'wrong', ['no', 'No.', 'false', 'no, it fails']);
    each(ask(['no']), 'match', ['no', 'N', 'No, it has the wrong type', 'false', 'falso']);
    each(ask(['no']), 'wrong', ['yes', 'sí']);
    each(ask(['false', 'falso']), 'match', ['false', '`false`', 'it is false', 'es falso']);
  });

  it('lets the learner compare a text without a clear yes or no', () => {
    each(ask(['no']), 'unsure', ['it does not compile', 'yes and no', 'sí o no', 'it depends', 'maybe', 'no es falso', 'perhaps']);
  });
});

describe('a text or code answer', () => {
  it('ignores spelling that does not change the fact', () => {
    each(ask(['string[]']), 'match', ['string[]', "'string[]'", '`string[]`', 'string []', 'Array<string>', 'array<string>', 'it is string[]']);
    each(ask(['./rate.js']), 'match', ['./rate.js', '"./rate.js"', 'rate.js']);
    each(ask(['node_modules']), 'match', ['node_modules/', './node_modules', 'the node_modules']);
    each(ask(['{"id":"C1"}']), 'match', ['{"id": "C1"}', '{ "id": "C1" }', "{'id':'C1'}"]);
    each(ask(['checkMember']), 'match', ['checkMember()', 'checkmember', '`checkMember`']);
    each(ask(['too-young']), 'match', ['too young', '"too-young"']);
    each(ask(['TS2322']), 'match', ['TS2322', 'ts2322', '2322', 'error TS2322']);
    each(ask(['discount']), 'match', ['discount', 'discuont', 'discout', 'a discount']);
    each(ask(['??']), 'match', ['??', '`??`']);
  });

  it('never accepts another text, and never calls it wrong without a reason', () => {
    each(ask(['a--b']), 'unsure', ['a-b', 'a b']);
    each(ask(['checkMember']), 'unsure', ['checkMembers', 'readAge', 'the caller is checkMember']);
    each(ask(['string[]']), 'unsure', ['string', 'number[]']);
    each(ask(['TS2322']), 'wrong', ['TS2345']);
    each(ask(['TS2322']), 'unsure', ['the type is wrong']);
    each(ask(['plus']), 'unsure', ['plum']);
  });

  it('gives blank for no text, and a closed question has no doubt', () => {
    each(ask(['7']), 'blank', ['', '   ']);
    const closed: AnswerSpec = { answers: ['TS2322'], options: [{ value: 'TS2322' }, { value: 'compiles' }] };
    each(closed, 'match', ['TS2322']);
    each(closed, 'wrong', ['compiles']);
  });
});

it('finds one typing error only', () => {
  expect(oneTypingError('object', 'objetc')).toBe(true);
  expect(oneTypingError('object', 'objects')).toBe(true);
  expect(oneTypingError('object', 'subject')).toBe(false);
});
