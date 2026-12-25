// @vitest-environment node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { createSession } from './compilerSession.ts';

/** The same WebAssembly file and the same session code as the page, in Node.js. */
let session;
beforeAll(async () => {
  const file = fileURLToPath(import.meta.resolve('@typescript/typescript-wasip1-wasm/lib/tsc.wasm'));
  session = await createSession(await WebAssembly.compile(readFileSync(file)));
}, 60_000);

describe('compiler session', () => {
  it('gives JavaScript for a correct program', () => {
    const result = session.check('const add = (a: number, b: number): number => a + b;\nconsole.log(add(1, 2));');
    expect(result.diagnostics).toEqual([]);
    expect(result.output).toContain('const add = (a, b) => a + b;');
  });

  it('gives the code and the line of an error, and no JavaScript', () => {
    const result = session.check('const é = 1;\nconst age: number = "65";');
    expect(result.diagnostics.map(({ code, line }) => [code, line])).toEqual([[2322, 1]]);
    expect(result.output).toBeNull();
  });

  it('is strict and has no DOM', () => {
    expect(session.check('const f = (x) => x;').diagnostics[0].code).toBe(7006);
    expect(session.check('const list = [1]; const n: number = list[1];').diagnostics[0].code).toBe(2322);
    expect(session.check('document.title;').diagnostics.length).toBe(1);
  });

  it('forgets the last program', () => {
    session.check('export const kept = 1;');
    expect(session.check('console.log(kept);').diagnostics[0].code).toBe(2304);
  });
});
