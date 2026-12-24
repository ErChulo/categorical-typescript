import { useEffect, useState, type ReactNode } from 'react';
import c01Tests from '../../../../docs/capstones/C01-tests.mjs?raw';
import { useI18n } from '../i18n/index.tsx';
import { downloadText } from '../storage/exportFile.ts';

/** The learner briefs. The build puts them in the bundle, so they also work offline. */
const files = import.meta.glob<string>('../../../../docs/capstones/*-brief-*.md', {
  query: '?raw',
  import: 'default',
});

/** Code, code with inner backticks, and bold text. The briefs use no other inline mark. */
function inline(text: string): ReactNode[] {
  return text.split(/(``.+?``|`[^`]+`|\*\*.+?\*\*)/s).map((part, index) => {
    if (index % 2 === 0) return part;
    if (part.startsWith('``')) return <code key={index}>{part.slice(2, -2).trim()}</code>;
    if (part.startsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>;
    return <strong key={index}>{inline(part.slice(2, -2))}</strong>;
  });
}

const cells = (row: string): string[] =>
  row
    .replace(/^\|\s*|\s*\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replaceAll('\\|', '|'));

const ITEM = /^(\s*)(?:-|\d+\.) /;

function list(lines: readonly string[], key: number): ReactNode {
  const indent = ITEM.exec(lines[0] ?? '')?.[1]?.length ?? 0;
  const items: string[][] = [];
  for (const line of lines) {
    if (ITEM.exec(line)?.[1]?.length === indent) items.push([line.replace(ITEM, '')]);
    else items.at(-1)?.push(line);
  }
  const children = items.map((item, index) => {
    const nested = item.findIndex((line, at) => at > 0 && ITEM.test(line));
    const text = nested === -1 ? item : item.slice(0, nested);
    return (
      <li key={index}>
        {inline(text.map((line) => line.trim()).join(' '))}
        {nested !== -1 && list(item.slice(nested), 0)}
      </li>
    );
  });
  const start = /^\s*(\d+)\./.exec(lines[0] ?? '')?.[1];
  return start === undefined ? (
    <ul key={key}>{children}</ul>
  ) : (
    <ol key={key} start={Number(start)}>
      {children}
    </ol>
  );
}

function table(lines: readonly string[], key: number): ReactNode {
  const [head = '', , ...rows] = lines;
  return (
    <div className="table-scroll" key={key} tabIndex={0}>
      <table className="table brief-table">
        <thead>
          <tr>
            {cells(head).map((cell, index) => (
              <th scope="col" key={index}>
                {inline(cell)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, at) => (
            <tr key={at}>
              {cells(row).map((cell, index) => (
                <td key={index} data-label={(cells(head)[index] ?? '').replaceAll('`', '')}>
                  <div>{inline(cell)}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Put the situation first. A brief file starts with its review status, the fictional-domain notice
 * and a copy of the title; on the page the title is already the heading, and the status and the
 * notice come directly after the situation. The parts of the brief move up one heading level,
 * because the heading above them is not shown. No other text changes.
 */
export function situationFirst(source: string): string {
  const parts =
    /^(# .*\n)([\s\S]*?)## (?:Project brief|(?:Brief|Enunciado) del proyecto)\n\s*### (?:Title|Título)\n[\s\S]*?(### (?:Situation|Situación)\n[\s\S]*?)(?=^### )/m.exec(
      source,
    );
  if (parts === null) return source;
  const [all, title = '', notice = '', situation = ''] = parts;
  const rest = source.slice(parts.index + all.length);
  const next = rest.search(/^## /m);
  const end = next === -1 ? rest.length : next;
  const up = (text: string): string => text.replace(/^### /gm, '## ');
  return `${title}\n${up(situation)}${notice.trim()}\n\n${up(rest.slice(0, end))}${rest.slice(end)}`;
}

/** Shows the Markdown subset of the capstone briefs. The page has the title, so `# ` is not shown. */
export function BriefText({ source }: { source: string }) {
  const nodes: ReactNode[] = [];
  const parts = source.split(/^(```[^\n]*\n[\s\S]*?^```)$/m);
  parts.forEach((part, at) => {
    if (at % 2 === 1) {
      const code = part.replace(/^```[^\n]*\n/, '').replace(/\n```$/, '');
      nodes.push(
        <pre className="code-block" key={`code-${at}`} tabIndex={0}>
          <code>{code}</code>
        </pre>,
      );
      return;
    }
    part.split(/\n{2,}/).forEach((block, index) => {
      const lines = block.split('\n').filter((line) => line !== '');
      const first = lines[0];
      const key = at * 1000 + index;
      if (first === undefined || first.startsWith('# ')) return;
      if (first.startsWith('### ')) nodes.push(<h4 key={key}>{inline(first.slice(4))}</h4>);
      else if (first.startsWith('## ')) nodes.push(<h3 key={key}>{inline(first.slice(3))}</h3>);
      else if (first.startsWith('|')) nodes.push(table(lines, key));
      else if (ITEM.test(first)) nodes.push(list(lines, key));
      else nodes.push(<p key={key}>{inline(lines.join(' '))}</p>);
    });
  });
  return <>{nodes}</>;
}

export function Brief({ capstoneId }: { capstoneId: string }) {
  const { t, lang } = useI18n();
  const [source, setSource] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    setSource(null);
    setFailed(false);
    const load = files[`../../../../docs/capstones/${capstoneId}-brief-${lang}.md`];
    if (load === undefined) {
      setFailed(true);
      return;
    }
    load().then(
      (text) => {
        if (current) setSource(text);
      },
      () => {
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [capstoneId, lang]);

  return (
    <section className="brief" aria-labelledby={`${capstoneId}-brief`}>
      <h2 id={`${capstoneId}-brief`}>{t('capstone.brief')}</h2>
      <p className="muted">{t('capstone.briefLead')}</p>
      {failed ? (
        <p className="banner banner-warn" role="alert">
          {t('capstone.briefFailed')}
        </p>
      ) : source === null ? (
        <p className="loading">…</p>
      ) : (
        <details open>
          <summary>{t('capstone.briefToggle')}</summary>
          <BriefText source={situationFirst(source)} />
        </details>
      )}
      {capstoneId === 'C01' && (
        <>
          <p className="muted">{t('capstone.testFileLead')}</p>
          <button
            type="button"
            className="button button-ghost"
            onClick={() => downloadText('c01.test.mjs', c01Tests, 'text/javascript')}
          >
            {t('capstone.testFile')}
          </button>
        </>
      )}
    </section>
  );
}
