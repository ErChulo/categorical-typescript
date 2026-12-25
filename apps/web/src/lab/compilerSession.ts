/**
 * The pinned TypeScript compiler as a function: text in, diagnostics and JavaScript out (ADR 0030).
 * It runs in `compiler.worker.ts` in the page and in Node.js in the tests, from the same package.
 */

import { API } from 'typescript/sync';
import { instantiateWasm, WasmTransport } from 'typescript/wasm';

export interface CompilerDiagnostic {
  /** For example 2322, for TS2322. */
  readonly code: number;
  readonly message: string;
  /** From 0, in the program text. */
  readonly line: number;
}

export interface CompilerResult {
  readonly diagnostics: readonly CompilerDiagnostic[];
  /** The JavaScript, or null when the program has an error. */
  readonly output: string | null;
}

export interface CompilerSession {
  check(text: string): CompilerResult;
}

const FILE = '/main.ts';

/** The strict options of the course, without the DOM: a program here has only the language. */
const OPTIONS = [
  '--strict', '--noUncheckedIndexedAccess', '--target', 'es2022', '--module', 'esnext',
  '--moduleDetection', 'force', '--lib', 'es2022', '--types', '',
];

/** A console is the one host object that a program gets. */
const HOST_FILE = '/host.d.ts';
const HOST_TEXT = 'declare const console: { log(...values: unknown[]): void };\n';

export async function createSession(module: WebAssembly.Module): Promise<CompilerSession> {
  const instance = await instantiateWasm(module, { stdout: () => undefined, stderr: () => undefined });
  const transport = new WasmTransport({ instance, cwd: '/' });
  const api = new API({ transport });
  transport.setFile(HOST_FILE, HOST_TEXT);
  const { options, errors } = api.parseCommandLine(OPTIONS);
  if (errors.length > 0) throw new Error(`The compiler options failed: ${errors[0]?.text ?? ''}`);

  return {
    check(text) {
      transport.setFile(FILE, text);
      const program = api.createProgram([HOST_FILE, FILE], options);
      try {
        const found = [
          ...program.getProgramDiagnostics(),
          ...program.getGlobalDiagnostics(),
          ...program.getSyntacticDiagnostics(),
          ...program.getSemanticDiagnostics(),
        ];
        const diagnostics = found.map((item) => ({
          code: item.code,
          message: item.text,
          line: item.startPosition?.line ?? 0,
        }));
        if (diagnostics.length > 0) return { diagnostics, output: null };
        const output = [...program.emitToString().outputFiles].find(([name]) => String(name) === '/main.js')?.[1].text;
        if (output === undefined) throw new Error('The compiler wrote no JavaScript.');
        return { diagnostics, output };
      } finally {
        program.dispose();
      }
    },
  };
}
