import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * Two builds from one source:
 *   default  - hosted static files in dist/ (site root; GitHub Pages overrides with --base)
 *   offline  - one self-contained index.html in dist-offline/ (ADR 0004)
 */
export default defineConfig(({ mode }) => {
  const offline = mode === 'offline';
  return {
    plugins: [react(), ...(offline ? [viteSingleFile()] : [])],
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
