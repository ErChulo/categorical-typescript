// C01 test file. All plan data is fictional. An agent wrote these tests.
//
// How to use it:
//   1. Put your code in src/index.ts. Export the names that the brief gives.
//   2. In package.json, set "type": "module".
//   3. Compile: npx tsc --ignoreConfig src/index.ts --strict --target es2022 --module nodenext --outDir dist
//   4. Save this file next to package.json as c01.test.mjs.
//   5. Run: node --test c01.test.mjs
//
// These tests sample your functions. A green result does not prove that every input is correct.
// They do not check your types: the compiler does that in step 3.
// When a test fails, read its name and find that rule in the brief.
//
// Archivo de pruebas de C01. Todos los datos del plan son ficticios. Un agente escribió estas pruebas.
//
// Cómo usarlo:
//   1. Pon tu código en src/index.ts. Exporta los nombres que da la guía.
//   2. En package.json, pon "type": "module".
//   3. Compila: npx tsc --ignoreConfig src/index.ts --strict --target es2022 --module nodenext --outDir dist
//   4. Guarda este archivo junto a package.json como c01.test.mjs.
//   5. Ejecuta: node --test c01.test.mjs
//
// Estas pruebas muestrean tus funciones. Un resultado verde no demuestra que toda entrada sea correcta.
// No comprueban tus tipos: el compilador lo hace en el paso 3.
// Cuando una prueba falla, lee su nombre y busca esa regla en la guía.
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LARKSPUR_RULES,
  eligibility,
  fromCurried,
  makeEligibilityRule,
  matchEligibility,
  parseFacts,
  project,
  toCurried,
  vestingPercent,
} from './dist/index.js';

const facts = (ageYears, serviceMonths, status = 'active') =>
  Object.freeze({ ageYears, serviceMonths, status });

// A second fictional plan. It shows that your functions read the rules that they receive.
const OTHER_RULES = Object.freeze({
  normalAgeYears: 60,
  earlyAgeYears: 50,
  earlyServiceMonths: 120,
  vestingThresholdMonths: 24,
});

const errors = (raw) => {
  const result = parseFacts(raw);
  assert.equal(result.ok, false);
  return result.errors.map((error) => `${error.field}:${error.code}`);
};

test('LARKSPUR_RULES has the four values of the brief', () => {
  assert.deepEqual(LARKSPUR_RULES, {
    normalAgeYears: 65,
    earlyAgeYears: 55,
    earlyServiceMonths: 360,
    vestingThresholdMonths: 60,
  });
});

test('parseFacts accepts both inclusive bounds and both statuses', () => {
  for (const raw of [facts(0, 0, 'active'), facts(120, 600, 'terminated')]) {
    assert.deepEqual(parseFacts(raw), { ok: true, value: { ...raw } });
  }
});

test('parseFacts rejects a value that is not a plain object', () => {
  for (const raw of [null, undefined, [], 'active', 42]) {
    assert.deepEqual(errors(raw), ['$:NOT_A_RECORD']);
  }
});

test('parseFacts reports missing fields in field order', () => {
  assert.deepEqual(errors({}), [
    'ageYears:AGE_REQUIRED',
    'serviceMonths:SERVICE_REQUIRED',
    'status:STATUS_REQUIRED',
  ]);
});

test('parseFacts rejects fractions, NaN, Infinity and text', () => {
  for (const value of [1.5, Number.NaN, Number.POSITIVE_INFINITY, '40']) {
    assert.deepEqual(errors({ ...facts(40, 24), ageYears: value }), ['ageYears:AGE_NOT_INTEGER']);
    assert.deepEqual(errors({ ...facts(40, 24), serviceMonths: value }), [
      'serviceMonths:SERVICE_NOT_INTEGER',
    ]);
  }
});

test('parseFacts reports extra keys last, in ascending order', () => {
  assert.deepEqual(errors({ zeta: 1, ageYears: -1, serviceMonths: 24, alpha: 1, status: 'active' }), [
    'ageYears:AGE_OUT_OF_RANGE',
    'alpha:UNKNOWN_FIELD',
    'zeta:UNKNOWN_FIELD',
  ]);
});

test('vestingPercent changes at each threshold', () => {
  const samples = [
    [0, 0],
    [59, 0],
    [60, 20],
    [119, 20],
    [120, 40],
    [179, 40],
    [180, 60],
    [239, 60],
    [240, 80],
    [600, 100],
  ];
  for (const [months, percent] of samples) assert.equal(vestingPercent(months), percent);
});

test('vestingPercent is total: a non-finite or negative number gives 0', () => {
  for (const months of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -1]) {
    assert.equal(vestingPercent(months), 0);
  }
});

test('eligibility includes the age and service thresholds', () => {
  assert.equal(eligibility(LARKSPUR_RULES, facts(65, 60)), 'normal');
  assert.equal(eligibility(LARKSPUR_RULES, facts(65, 59)), 'not-eligible');
  assert.equal(eligibility(LARKSPUR_RULES, facts(40, 60, 'terminated')), 'deferred-vested');
  assert.equal(eligibility(LARKSPUR_RULES, facts(40, 60)), 'not-eligible');
});

test('eligibility reads the thresholds from the rules argument', () => {
  assert.equal(eligibility(OTHER_RULES, facts(60, 24)), 'normal');
  assert.equal(eligibility(OTHER_RULES, facts(50, 120, 'terminated')), 'early');
  assert.equal(eligibility(LARKSPUR_RULES, facts(60, 24)), 'not-eligible');
});

test('project gives both results for the same facts', () => {
  for (const item of [facts(66, 72), facts(30, 150, 'terminated'), facts(30, 12)]) {
    assert.deepEqual(project(LARKSPUR_RULES, item), {
      eligibility: eligibility(LARKSPUR_RULES, item),
      vestingPercent: vestingPercent(item.serviceMonths),
    });
  }
});

test('matchEligibility selects the branch of the tag', () => {
  const cases = { normal: 1, early: 2, 'deferred-vested': 3, 'not-eligible': 4 };
  for (const [tag, value] of Object.entries(cases)) assert.equal(matchEligibility(tag, cases), value);
});

test('toCurried and fromCurried are inverse on samples', () => {
  const join = (a, b) => `${a}-${b}`;
  const curried = (a) => (b) => `${a}-${b}`;
  assert.equal(fromCurried(toCurried(join))(1, 2), join(1, 2));
  assert.equal(toCurried(fromCurried(curried))(1)(2), curried(1)(2));
});

test('makeEligibilityRule configures one plan and agrees with eligibility', () => {
  for (const rules of [LARKSPUR_RULES, OTHER_RULES]) {
    const rule = makeEligibilityRule(rules);
    for (const item of [facts(60, 24), facts(52, 200), facts(20, 60, 'terminated')]) {
      assert.equal(rule(item), eligibility(rules, item));
    }
  }
});
