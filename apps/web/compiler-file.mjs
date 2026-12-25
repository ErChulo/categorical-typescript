/**
 * The WebAssembly build of the pinned compiler (ADR 0030). It is 54 MB, so the build stores gzip
 * data (14 MB) and the worker expands it. The name has no `.gz`, because some servers expand that.
 * The page gets the file only when the learner asks for the compiler.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const { compilerVersion } = JSON.parse(readFileSync(new URL('../../version.json', import.meta.url), 'utf8'));
export const COMPILER_FILE = `compiler/typescript-${compilerVersion}.bin`;

const wasm = () =>
  readFileSync(fileURLToPath(import.meta.resolve('@typescript/typescript-wasip1-wasm/lib/tsc.wasm')));

export function compilerFile() {
  return {
    name: 'compiler-file',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: COMPILER_FILE, source: gzipSync(wasm()) });
    },
    configureServer(server) {
      server.middlewares.use(`/${COMPILER_FILE}`, (_request, response) => {
        response.end(wasm());
      });
    },
  };
}
