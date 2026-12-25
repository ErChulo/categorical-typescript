import { describe, expect, it } from 'vitest';
import { probeCompilerPackage } from './compilerProbe.js';

/** The shape of 7.0.2: native binary, unstable API, no browser build. */
const pinned = {
  version: '7.0.2',
  browser: undefined,
  exports: {
    './package.json': './package.json',
    '.': './lib/version.cjs',
    './unstable/ast': './dist/ast/index.js',
  },
  files: ['package.json', 'bin/tsc', 'lib/version.cjs', 'dist/ast/index.js'],
};

describe('browser compiler probe', () => {
  it('reports no browser compiler for the 7.0.2 package shape', () => {
    expect(probeCompilerPackage(pinned)).toEqual({
      version: '7.0.2',
      browserEntry: null,
      wasm: [],
      canRunInBrowser: false,
    });
  });

  it('reports a browser field', () => {
    const probe = probeCompilerPackage({ ...pinned, browser: './lib/browser.js' });
    expect(probe.browserEntry).toBe('package.json browser: ./lib/browser.js');
    expect(probe.canRunInBrowser).toBe(true);
  });

  it('reports a browser field map', () => {
    const probe = probeCompilerPackage({ ...pinned, browser: { './lib/fs.js': false } });
    expect(probe.browserEntry).toBe('package.json browser map');
    expect(probe.canRunInBrowser).toBe(true);
  });

  it('reports a ./browser export', () => {
    const probe = probeCompilerPackage({
      ...pinned,
      exports: { ...pinned.exports, './browser': './dist/browser/index.js' },
    });
    expect(probe.browserEntry).toBe('exports ./browser');
    expect(probe.canRunInBrowser).toBe(true);
  });

  it('reports the ./wasm export of 7.1', () => {
    const probe = probeCompilerPackage({
      ...pinned,
      version: '7.1.2',
      exports: { ...pinned.exports, './wasm': './dist/wasm/index.js' },
    });
    expect(probe.browserEntry).toBe('exports ./wasm');
    expect(probe.canRunInBrowser).toBe(true);
  });

  it('reports a browser condition inside an export', () => {
    const probe = probeCompilerPackage({
      ...pinned,
      exports: { '.': { browser: './dist/browser/index.js', node: './lib/version.cjs' } },
    });
    expect(probe.browserEntry).toBe('exports . browser condition');
    expect(probe.canRunInBrowser).toBe(true);
  });

  it('reports an older browser entry file', () => {
    const probe = probeCompilerPackage({
      ...pinned,
      files: [...pinned.files, 'lib/typescript.js'],
    });
    expect(probe.browserEntry).toBe('lib/typescript.js');
    expect(probe.canRunInBrowser).toBe(true);
  });

  it('does not treat the Node tsserver library as a browser entry', () => {
    const probe = probeCompilerPackage({
      ...pinned,
      files: [...pinned.files, 'lib/tsserverlibrary.js'],
    });
    expect(probe.browserEntry).toBeNull();
    expect(probe.canRunInBrowser).toBe(false);
  });

  it('lists every WebAssembly file once and in order', () => {
    const probe = probeCompilerPackage({
      ...pinned,
      files: [...pinned.files, 'lib/tsc.wasm', 'lib/tsc.wasm', 'dist/api/host.wasm'],
    });
    expect(probe.wasm).toEqual(['dist/api/host.wasm', 'lib/tsc.wasm']);
    expect(probe.canRunInBrowser).toBe(true);
  });

  it('prefers the package field over an entry file', () => {
    const probe = probeCompilerPackage({
      ...pinned,
      browser: './lib/browser.js',
      files: [...pinned.files, 'lib/typescript.js'],
    });
    expect(probe.browserEntry).toBe('package.json browser: ./lib/browser.js');
  });

  it('gives the same verdict on a second call', () => {
    expect(probeCompilerPackage(pinned)).toEqual(probeCompilerPackage(pinned));
  });
});
