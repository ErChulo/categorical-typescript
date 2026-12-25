/** The hosted build. The offline build replaces this file with `startCompiler.offline.ts`. */

declare const __COMPILER_FILE__: string;

export const startCompiler: (() => { readonly worker: Worker; readonly url: string }) | null = () => ({
  worker: new Worker(new URL('./compiler.worker.ts', import.meta.url), { type: 'module' }),
  url: new URL(`${import.meta.env.BASE_URL}${__COMPILER_FILE__}`, window.location.href).href,
});
