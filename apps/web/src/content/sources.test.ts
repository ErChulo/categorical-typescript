import { describe, expect, it } from 'vitest';
import { SOURCE_GROUPS, SOURCE_LICENSES, SOURCE_META, SOURCE_PROBLEMS, SOURCE_SOURCES } from './sources.ts';

describe('sources panel data', () => {
  it('loads the manifest with no problem', () => {
    expect(SOURCE_PROBLEMS).toEqual([]);
    expect(SOURCE_META).not.toBeNull();
  });

  it('holds the 195 source records that the manifest lists', () => {
    expect(SOURCE_SOURCES).toHaveLength(195);
    expect(new Set(SOURCE_SOURCES.map((source) => source.id)).size).toBe(195);
  });

  it('resolves every licence id', () => {
    const ids = new Set(SOURCE_LICENSES.map((license) => license.id));
    for (const source of SOURCE_SOURCES) expect(ids.has(source.license)).toBe(true);
  });

  it('groups the records into the documents they came from', () => {
    const documents = SOURCE_GROUPS.map((group) => [group.title, group.version]);
    expect(documents).toEqual([
      ['Bash Reference Manual', 'Edition 5.3'],
      ['GNU Coreutils manual', 'GNU Coreutils 9.9'],
      ['GNU Coreutils manual', 'GNU Coreutils 9.5'],
      ['Function composition', 'Wikipedia, retrieved 2026-12-11'],
      ['Introduction to Node.js', 'Node.js Learn, retrieved 2026-12-12'],
      ['An introduction to the npm package manager', 'Node.js Learn, retrieved 2026-12-12'],
      ['package.json', 'npm CLI 11.21.3 (v11 docs)'],
      ['npm-install', 'npm CLI 11.21.3 (v11 docs)'],
      ['package-lock.json', 'npm CLI 11.21.3 (v11 docs)'],
      ['npm-ci', 'npm CLI 11.21.3 (v11 docs)'],
      ['npm-run', 'npm CLI 11.21.3 (v11 docs)'],
      ['npx', 'npm CLI 11.21.3 (v11 docs)'],
      ['npm-pkg', 'npm CLI 11.21.3 (v11 docs)'],
      ['Downloading and installing Node.js and npm', 'npm Docs, retrieved 2026-12-12'],
      ['npm-init', 'npm CLI 11.21.3 (v11 docs)'],
      ['What is a tsconfig.json', 'TypeScript 7.0.2 documentation'],
      ['strict', 'TypeScript 7.0.2 documentation'],
      ['module', 'TypeScript 7.0.2 documentation'],
      ['sourceMap', 'TypeScript 7.0.2 documentation'],
      ['outDir', 'TypeScript 7.0.2 documentation'],
      ['rootDir', 'TypeScript 7.0.2 documentation'],
      ['Modules - Reference', 'TypeScript 7.0.2 documentation'],
      ['Modules: Packages', 'Node.js v26.15.0 documentation'],
      ['noEmit', 'TypeScript 7.0.2 documentation'],
      ['Command-line API', 'Node.js v26.15.0 documentation'],
      ['Understanding Errors', 'TypeScript 7.0.2 documentation'],
      ['Debugging Node.js', 'Node.js Learn, retrieved 2026-12-12'],
      ['Test runner', 'Node.js v26.15.0 documentation'],
      ['git-commit', 'Git manual (git-scm.com), retrieved 2026-12-12'],
      ['git-log', 'Git manual (git-scm.com), retrieved 2026-12-12'],
      ['git-diff', 'Git manual (git-scm.com), retrieved 2026-12-12'],
      ['git-status', 'Git manual (git-scm.com), retrieved 2026-12-12'],
      ['git-add', 'Git manual (git-scm.com), retrieved 2026-12-12'],
      ['Assert', 'Node.js v26.15.0 documentation'],
      ['Narrowing', 'TypeScript 7.0.2 documentation'],
      ['forall x: Calgary', 'Fall 2025 (2026-10-22 bb86fe9)'],
      ['Object Types', 'TypeScript 7.0.2 documentation'],
      ['Everyday Types', 'TypeScript 7.0.2 documentation'],
      ['TypeScript 4.9', 'TypeScript 4.9 release notes'],
      ['Category Theory for Programming', 'arXiv:2209.01259v2, 2026-03-05'],
      ['JSON.stringify()', 'MDN Web Docs, retrieved 2026-12-13'],
      ['JSON.parse()', 'MDN Web Docs, retrieved 2026-12-13'],
      ['TypeScript 2.0', 'TypeScript 2.0 release notes'],
      ['More on Functions', 'TypeScript 7.0.2 documentation'],
      ['undefined', 'MDN Web Docs, retrieved 2026-12-13'],
      ['Category Theory for Programmers', 'February 14, 2020'],
      ['Equality comparisons and sameness', 'MDN Web Docs, mdn/content commit bf3ae29c8390'],
      ['Number', 'MDN Web Docs, mdn/content commit bf3ae29c8390'],
      ['Number.isSafeInteger()', 'MDN Web Docs, mdn/content commit bf3ae29c8390'],
      ['Closures', 'MDN Web Docs, mdn/content commit bf3ae29c8390'],
      ['Iterators and generators', 'MDN Web Docs, mdn/content commit bf3ae29c8390'],
      ['TypeScript for Java/C# Programmers', 'TypeScript-Website commit 0f42ac73308b'],
      ['More on Functions', 'TypeScript-Website commit 0f42ac73308b'],
      ['Generics', 'TypeScript-Website commit 0f42ac73308b'],
      ['Array.prototype.reduce()', 'MDN Web Docs, mdn/content commit bf3ae29c8390'],
      ['Array.prototype.every()', 'MDN Web Docs, mdn/content commit bf3ae29c8390'],
      ['Type Compatibility', 'TypeScript-Website commit 0f42ac73308b'],
      ['Type Inference', 'TypeScript-Website commit 0f42ac73308b'],
      ['TypeScript 5.5', 'TypeScript-Website commit 0f42ac73308b'],
      ['TypeScript 2.6', 'TypeScript-Website commit 0f42ac73308b'],
      ['Everyday Types', 'TypeScript-Website commit 0f42ac73308b'],
      ['Object Types', 'TypeScript-Website commit 0f42ac73308b'],
      ['Declaration Merging', 'TypeScript-Website commit 0f42ac73308b'],
      ['Keyof Type Operator', 'TypeScript-Website commit 0f42ac73308b'],
      ['Typeof Type Operator', 'TypeScript-Website commit 0f42ac73308b'],
      ['Indexed Access Types', 'TypeScript-Website commit 0f42ac73308b'],
      ['Mapped Types', 'TypeScript-Website commit 0f42ac73308b'],
      ['Conditional Types', 'TypeScript-Website commit 0f42ac73308b'],
      ['Template Literal Types', 'TypeScript-Website commit 0f42ac73308b'],
      ['TypeScript 3.7', 'TypeScript-Website commit 0f42ac73308b'],
      ['Utility Types', 'TypeScript-Website commit 0f42ac73308b'],
      ['Symbols', 'TypeScript-Website commit 0f42ac73308b'],
      ['Applicative functor', 'Wikipedia, retrieved 2026-12-20'],
      ['Data validation', 'Wikipedia, retrieved 2026-12-20'],
      ['Fold (higher-order function)', 'Wikipedia, retrieved 2026-12-20'],
      ['Bidirectional transformation', 'Wikipedia, retrieved 2026-12-20'],
      ['Monad transformer', 'Wikipedia, retrieved 2026-12-20'],
      ['Controlled natural language', 'Wikipedia, retrieved 2026-12-20'],
      ['Software requirements specification', 'Wikipedia, retrieved 2026-12-20'],
      ['Annotation', 'Wikipedia, retrieved 2026-12-20'],
      ['Formal specification', 'Wikipedia, retrieved 2026-12-20'],
      ['Commutative diagram', 'Wikipedia, retrieved 2026-12-20'],
      ['Join (SQL)', 'Wikipedia, retrieved 2026-12-20'],
      ['Invariant (mathematics)', 'Wikipedia, retrieved 2026-12-20'],
      ['Finite-state machine', 'Wikipedia, retrieved 2026-12-20'],
      ['Algebraic data type', 'Wikipedia, retrieved 2026-12-20'],
      ['Requirements traceability', 'Wikipedia, retrieved 2026-12-20'],
      ['Result type', 'Wikipedia, retrieved 2026-12-20'],
      ['Option type', 'Wikipedia, retrieved 2026-12-20'],
      ['Error', 'MDN Web Docs, retrieved 2026-12-20'],
      ['Tagged union', 'Wikipedia, retrieved 2026-12-20'],
      ['Promise', 'MDN Web Docs, retrieved 2026-12-20'],
      ['async function', 'MDN Web Docs, retrieved 2026-12-20'],
      ['AbortController', 'MDN Web Docs, retrieved 2026-12-20'],
      ['The Node.js Event Loop', 'Node.js Learn, retrieved 2026-12-20'],
      ['Dependency injection', 'Wikipedia, retrieved 2026-12-20'],
      ['Persistent data structure', 'Wikipedia, retrieved 2026-12-20'],
      ['JSON', 'Wikipedia, retrieved 2026-12-20'],
      ['Window: structuredClone() method', 'MDN Web Docs, retrieved 2026-12-20'],
      ['QuickCheck', 'Wikipedia, retrieved 2026-12-20'],
      ['Classes', 'TypeScript 7.0.2 documentation'],
      ['TypeScript 5.0', 'TypeScript 5.0 release notes'],
      ['Hexagonal architecture', 'Wikipedia, retrieved 2026-12-20'],
      ['Dependency inversion principle', 'Wikipedia, retrieved 2026-12-20'],
      ['Functional programming', 'Wikipedia, retrieved 2026-12-20'],
      ['TypeScript', 'Wikipedia, retrieved 2026-12-20'],
      ['Publishing', 'TypeScript 7.0.2 documentation'],
      ['Performance measurement APIs', 'Node.js v26.15.1 documentation'],
    ]);
    expect(SOURCE_GROUPS.reduce((total, group) => total + group.sources.length, 0)).toBe(195);
  });
});
