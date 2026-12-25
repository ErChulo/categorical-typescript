import type { CompilerResult } from './compilerSession.ts';
import type { CompilerReply, CompilerRequest } from './compiler.worker.ts';
import { startCompiler } from './startCompiler.ts';

/** False in the offline file and in a browser without the parts that the compiler needs. */
export const canLoadCompiler =
  startCompiler !== null &&
  typeof Worker !== 'undefined' &&
  typeof WebAssembly !== 'undefined' &&
  typeof DecompressionStream !== 'undefined';

export interface CompilerClient {
  check(text: string): Promise<CompilerResult>;
}

/** One compiler for the page: it uses much memory, so a second page visit uses the same one. */
let loading: Promise<CompilerClient> | null = null;

export function loadCompiler(): Promise<CompilerClient> {
  loading ??= load().catch((error: unknown) => {
    loading = null;
    throw error;
  });
  return loading;
}

async function load(): Promise<CompilerClient> {
  if (startCompiler === null) throw new Error('This build has no compiler.');
  const { worker, url } = startCompiler();
  let queue: Promise<unknown> = Promise.resolve();

  /** One request at a time, so each reply belongs to the last request. */
  const send = (request: CompilerRequest): Promise<CompilerReply> => {
    const next = queue.then(
      () =>
        new Promise<CompilerReply>((resolve, reject) => {
          worker.onmessage = (event: MessageEvent<CompilerReply>) => {
            if (event.data.kind === 'failed') reject(new Error(event.data.message));
            else resolve(event.data);
          };
          worker.onerror = (event) => {
            reject(new Error(event.message || 'The compiler stopped.'));
          };
          worker.postMessage(request);
        }),
    );
    queue = next.catch(() => undefined);
    return next;
  };

  try {
    await send({ kind: 'load', url });
  } catch (error) {
    worker.terminate();
    throw error;
  }
  return {
    async check(text) {
      const reply = await send({ kind: 'check', text });
      if (reply.kind !== 'result') throw new Error('The compiler gave no result.');
      return reply.result;
    },
  };
}
