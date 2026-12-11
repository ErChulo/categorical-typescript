import { useEffect, useId, useRef, useState } from 'react';
import type { LessonVisual } from '@ct/course-core';
import {
  initialState,
  nextStep,
  previousStep,
  resetStep,
  visibleValues,
  withInput,
  type CompositionState,
} from '@ct/course-core';
import { useI18n } from '../i18n/index.tsx';

type CompositionVisual = Extract<LessonVisual, { kind: 'composition' }>;

/** One small layout preference. It holds no progress and no learner work. */
const LAYOUT_KEY = 'ct.layout.v1';

function readExpanded(): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    const raw = localStorage.getItem(LAYOUT_KEY);
    if (raw === null) return false;
    const parsed: unknown = JSON.parse(raw);
    return (
      typeof parsed === 'object' &&
      parsed !== null &&
      (parsed as { expanded?: unknown }).expanded === true
    );
  } catch {
    return false;
  }
}

function writeExpanded(expanded: boolean): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (expanded) localStorage.setItem(LAYOUT_KEY, JSON.stringify({ version: 1, expanded }));
    else localStorage.removeItem(LAYOUT_KEY);
  } catch {
    // A refused write only loses the preference; the page still works.
  }
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (): void => {
      setReduced(query.matches);
    };
    update();
    query.addEventListener('change', update);
    return () => {
      query.removeEventListener('change', update);
    };
  }, []);

  return reduced;
}

/** Steps through f, then g, then the composition. The model holds every number. */
export function CompositionLab({ visual }: { visual: CompositionVisual }) {
  const { t, pick } = useI18n();
  const [state, setState] = useState<CompositionState>(() => initialState(visual.model));
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState<boolean>(readExpanded);
  const [focused, setFocused] = useState(false);
  const reduced = usePrefersReducedMotion();
  const inputId = useId();
  const titleId = useId();
  const timer = useRef<number | undefined>(undefined);
  const focusButton = useRef<HTMLButtonElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!focused) return;
    returnFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setFocused(false);
        return;
      }
      if (event.key !== 'Tab' || sectionRef.current === null) return;

      const nodes = sectionRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const list = Array.from(nodes).filter((node) => node.getClientRects().length > 0);
      if (list.length === 0) {
        event.preventDefault();
        return;
      }
      const first: HTMLElement | null = list[0] ?? null;
      const last: HTMLElement | null = list[list.length - 1] ?? null;
      if (first === null || last === null) {
        event.preventDefault();
        return;
      }
      const active = document.activeElement;

      if (!sectionRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    focusButton.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
      const target = returnFocus.current ?? focusButton.current;
      target?.focus();
    };
  }, [focused]);

  useEffect(() => {
    if (!playing) return;
    if (reduced || state.step === 2) {
      setPlaying(false);
      return;
    }
    timer.current = window.setTimeout(() => {
      setState((current) => nextStep(current));
    }, 900);
    return () => {
      window.clearTimeout(timer.current);
    };
  }, [playing, reduced, state.step]);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
    },
    [],
  );

  const values = visibleValues(state);
  const shown = (value: number | null): string =>
    value === null ? t('visual.pending') : String(value);

  const codeLines = [
    { active: state.step >= 1, text: `const f = (x: number): number => ${visual.model.factor} * x;` },
    { active: state.step >= 2, text: `const g = (y: number): number => y + ${visual.model.offset};` },
    { active: state.step >= 2, text: 'const h = (x: number): number => g(f(x));' },
  ];

  const trace =
    state.step === 0
      ? t('visual.traceStart', { a: values.a })
      : state.step === 1
        ? t('visual.traceMiddle', { a: values.a, b: shown(values.b) })
        : t('visual.traceEnd', { a: values.a, b: shown(values.b), c: shown(values.c) });

  const toggleExpanded = (): void => {
    setExpanded((current) => {
      const next = !current;
      writeExpanded(next);
      return next;
    });
  };

  const restoreLayout = (): void => {
    setExpanded(false);
    setFocused(false);
    writeExpanded(false);
  };

  const changeInput = (next: number): void => {
    setPlaying(false);
    setState(withInput(visual.model, next));
  };

  return (
    <section
      ref={sectionRef}
      className={`lesson-section composition-lab${expanded ? ' is-expanded' : ''}${focused ? ' is-focused' : ''}`}
      aria-labelledby={titleId}
      role={focused ? 'dialog' : undefined}
      aria-modal={focused ? true : undefined}
    >
      <div className="section-head">
        <h3 id={titleId}>{pick(visual.title)}</h3>
        <span className="section-count mono">3</span>
      </div>
      <p>{pick(visual.caption)}</p>

      <div className="composition-panel-controls" role="group" aria-label={t('layout.controls')}>
        <button
          type="button"
          className="button button-ghost button-small"
          aria-pressed={expanded}
          onClick={toggleExpanded}
        >
          {expanded ? t('layout.collapse') : t('layout.expand')}
        </button>
        <button
          ref={focusButton}
          type="button"
          className="button button-ghost button-small"
          aria-pressed={focused}
          onClick={() => {
            setFocused((current) => !current);
          }}
        >
          {focused ? t('layout.exitFocus') : t('layout.focus')}
        </button>
        <button
          type="button"
          className="button button-ghost button-small"
          onClick={restoreLayout}
        >
          {t('layout.reset')}
        </button>
      </div>

      <div className="composition-controls">
        <label htmlFor={inputId}>{t('visual.input')}</label>
        <input
          id={inputId}
          type="range"
          min={visual.model.min}
          max={visual.model.max}
          step={1}
          value={state.input}
          onChange={(event) => {
            changeInput(Number(event.target.value));
          }}
        />
        <output htmlFor={inputId} className="composition-input-value mono">
          {state.input}
        </output>
        <div className="composition-buttons">
          <button
            type="button"
            className="button button-ghost"
            disabled={state.step === 0}
            onClick={() => {
              setPlaying(false);
              setState((current) => previousStep(current));
            }}
          >
            {t('visual.previous')}
          </button>
          <button
            type="button"
            className="button button-ghost"
            disabled={state.step === 2}
            onClick={() => {
              setState((current) => nextStep(current));
            }}
          >
            {t('visual.next')}
          </button>
          <button
            type="button"
            className="button button-ghost"
            aria-pressed={playing}
            disabled={reduced || state.step === 2}
            onClick={() => {
              setPlaying((current) => !current);
            }}
          >
            {playing ? t('visual.pause') : t('visual.play')}
          </button>
          <button
            type="button"
            className="button button-ghost"
            onClick={() => {
              setPlaying(false);
              setState((current) => resetStep(current));
            }}
          >
            {t('visual.reset')}
          </button>
        </div>
      </div>
      {reduced && <p className="small muted">{t('visual.noMotion')}</p>}

      <div className="composition-stage">
        <div className="composition-figure">
      <svg
        className="composition-diagram"
        viewBox="0 0 640 205"
        role="img"
        aria-label={trace}
      >
        <defs>
          <marker id="arrow-composition" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" className="composition-arrow-head" />
          </marker>
        </defs>

        <line
          className={state.step >= 1 ? 'composition-arrow is-active' : 'composition-arrow'}
          x1="126"
          y1="80"
          x2="284"
          y2="80"
          markerEnd="url(#arrow-composition)"
        />
        <text className="composition-arrow-label" x="205" y="66" textAnchor="middle">
          f
        </text>

        <line
          className={state.step >= 2 ? 'composition-arrow is-active' : 'composition-arrow'}
          x1="356"
          y1="80"
          x2="514"
          y2="80"
          markerEnd="url(#arrow-composition)"
        />
        <text className="composition-arrow-label" x="435" y="66" textAnchor="middle">
          g
        </text>

        <path
          className={state.step >= 2 ? 'composition-arrow is-active' : 'composition-arrow'}
          d="M90 126 C 90 182, 550 182, 550 126"
          fill="none"
          markerEnd="url(#arrow-composition)"
        />
        <text className="composition-arrow-label" x="320" y="196" textAnchor="middle">
          h = g ∘ f
        </text>

        {[
          { x: 90, name: 'A', value: shown(values.a) },
          { x: 320, name: 'B', value: shown(values.b) },
          { x: 550, name: 'C', value: shown(values.c) },
        ].map((node, index) => (
          <g key={node.name} className="composition-node">
            <circle
              cx={node.x}
              cy={80}
              r="36"
              className={state.step >= index ? 'composition-circle is-active' : 'composition-circle'}
            />
            <text className="composition-node-name" x={node.x} y="86" textAnchor="middle">
              {node.name}
            </text>
            <text className="composition-node-value mono" x={node.x} y="28" textAnchor="middle">
              {node.value}
            </text>
          </g>
        ))}
      </svg>

      <p className="composition-trace" aria-live="polite">
        {trace}
      </p>
        </div>

        <div className="composition-side">
      <ol className="composition-code">
        {codeLines.map((line) => (
          <li key={line.text} className={line.active ? 'is-active' : undefined}>
            <code>{line.text}</code>
          </li>
        ))}
      </ol>

      <p className="small muted">
        {t('visual.result')}: <strong className="mono">{shown(values.c)}</strong>
      </p>
        </div>
      </div>
    </section>
  );
}
