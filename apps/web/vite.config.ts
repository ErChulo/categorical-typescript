import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { CAPSTONES, COURSE_MODULES, EXCEL_MODULES } from '@ct/course-core';
import { COMPILER_FILE, compilerFile } from './compiler-file.mjs';

/**
 * GitHub Pages has no rewrite rule, so a direct link gave the status 404. A static host sends
 * `en/chapter/M01.html` for `/en/chapter/M01`, so each address of the course gets its copy of
 * `index.html`. `404.html` stays for an address that names nothing.
 */
function routeFiles(): Plugin {
  const pages = [
    ...['dashboard', 'curriculum', 'workbench', 'glossary', 'sources', 'settings', 'excel'],
    ...COURSE_MODULES.flatMap(({ id }) => [`chapter/${id}`, `assessment/${id}`]),
    ...CAPSTONES.map(({ id }) => `capstone/${id}`),
    ...EXCEL_MODULES.filter(({ status }) => status === 'draft').map(({ id }) => `excel/${id}`),
  ];
  return {
    name: 'route-files',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const page = bundle['index.html'];
        if (page?.type !== 'asset') return;
        const files = ['404', ...['en', 'es'].flatMap((lang) => pages.map((path) => `${lang}/${path}`))];
        for (const file of files) {
          this.emitFile({ type: 'asset', fileName: `${file}.html`, source: page.source });
        }
      },
    },
  };
}

/** The offline file has no worker, so it gets the file that says so. */
function noCompiler(): Plugin {
  return {
    name: 'no-compiler',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!source.endsWith('/startCompiler.ts')) return null;
      return this.resolve(source.replace('.ts', '.offline.ts'), importer, { skipSelf: true });
    },
  };
}

/**
 * Two builds from one source:
 *   default  - hosted static files in dist/ (site root; GitHub Pages overrides with --base)
 *   offline  - one self-contained index.html in dist-offline/ (ADR 0004)
 */
export default defineConfig(({ mode }) => {
  const offline = mode === 'offline';
  return {
    plugins: [react(), ...(offline ? [noCompiler(), viteSingleFile()] : [routeFiles(), compilerFile()])],
    define: { __COMPILER_FILE__: JSON.stringify(COMPILER_FILE) },
    worker: { format: 'es' },
    base: offline ? './' : '/',
    build: {
      outDir: offline ? 'dist-offline' : 'dist',
      emptyOutDir: true,
      target: 'es2022',
      sourcemap: !offline,
      assetsInlineLimit: offline ? 100_000_000 : 4096,
      cssCodeSplit: !offline,
      rollupOptions: offline ? { output: { inlineDynamicImports: true } } : {},
    },
  };
});
