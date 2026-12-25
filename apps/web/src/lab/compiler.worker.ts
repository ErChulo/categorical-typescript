/** The compiler in its own thread. It gets the program as text and never runs it. */

import { createSession, type CompilerResult, type CompilerSession } from './compilerSession.ts';

export type CompilerRequest =
  | { readonly kind: 'load'; readonly url: string }
  | { readonly kind: 'check'; readonly text: string };
export type CompilerReply =
  | { readonly kind: 'ready' }
  | { readonly kind: 'result'; readonly result: CompilerResult }
  | { readonly kind: 'failed'; readonly message: string };

let session: CompilerSession | null = null;

/** The file is gzip data. A server can also expand it on the way, so the first bytes decide. */
async function loadModule(url: string): Promise<WebAssembly.Module> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return WebAssembly.compile(bytes);
  const wasm = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return WebAssembly.compile(await new Response(wasm).arrayBuffer());
}

async function answer(request: CompilerRequest): Promise<CompilerReply> {
  if (request.kind === 'load') {
    session = await createSession(await loadModule(request.url));
    return { kind: 'ready' };
  }
  if (session === null) throw new Error('The compiler is not loaded.');
  return { kind: 'result', result: session.check(request.text) };
}

self.onmessage = (event: MessageEvent<CompilerRequest>) => {
  answer(event.data)
    .catch((error: unknown): CompilerReply => ({
      kind: 'failed',
      message: error instanceof Error ? error.message : String(error),
    }))
    .then((reply) => {
      self.postMessage(reply);
    });
};
