import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import type { LessonVisual } from '@ct/course-core';
import {
  COMPOSITION_STEPS,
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
const DEFAULT_SPLIT = 0.62;
const MIN_PANEL_PX = 288;
const RESIZER_REM = 0.75;
const STAGE_GAP_REM = 1.25;
const TWO_COLUMN_PX = 900;
const LAST_STEP = COMPOSITION_STEPS - 1;

type LayoutPreference = { expanded: boolean; split: number };

function readLayout(): LayoutPreference {
  const fallback: LayoutPreference = { expanded: false, split: DEFAULT_SPLIT };
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(LAYOUT_KEY);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return fallback;
    const record = parsed as { expanded?: unknown; split?: unknown };
    const split =
      typeof record.split === 'number' && Number.isFinite(record.split)
        ? Math.min(Math.max(record.split, 0.15), 0.85)
        : DEFAULT_SPLIT;
    return { expanded: record.expanded === true, split };
  } catch {
    return fallback;
  }
}

function saveLayout(preference: LayoutPreference): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (!preference.expanded && Math.abs(preference.split - DEFAULT_SPLIT) < 0.001) {
      localStorage.removeItem(LAYOUT_KEY);
      return;
    }
    localStorage.setItem(
      LAYOUT_KEY,
      JSON.stringify({ version: 1, expanded: preference.expanded, split: preference.split }),
    );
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

/** Steps through f, then g, then the direct path h. The model holds every number. */
export function CompositionLab({ visual }: { visual: CompositionVisual }) {
  const { t, pick } = useI18n();
  const [state, setState] = useState<CompositionState>(() => initialState(visual.model));
  const [playing, setPlaying] = useState(false);
  const [layout, setLayout] = useState<LayoutPreference>(readLayout);
  const [focused, setFocused] = useState(false);
  const [twoColumn, setTwoColumn] = useState(false);
  const [stageWidth, setStageWidth] = useState(0);
  const reduced = usePrefersReducedMotion();
  const inputId = useId();
  const titleId = useId();
  const timer = useRef<number | undefined>(undefined);
  const focusButton = useRef<HTMLButtonElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const splitRef = useRef(layout.split);
  const layoutRef = useRef(layout);
  const returnFocus = useRef<HTMLElement | null>(null);

  const expanded = layout.expanded;

  const updateLayout = (next: LayoutPreference, persist = true): void => {
    layoutRef.current = next;
    splitRef.current = next.split;
    setLayout(next);
    if (persist) saveLayout(next);
  };

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (section === null || stage === null || typeof ResizeObserver === 'undefined') return;
    const update = (): void => {
      setTwoColumn(section.clientWidth >= TWO_COLUMN_PX);
      setStageWidth(stage.getBoundingClientRect().width);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(section);
    observer.observe(stage);
    return () => {
      observer.disconnect();
    };
  }, []);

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
    if (reduced || state.step === LAST_STEP) {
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

  const usableWidth = stageWidth - (STAGE_GAP_REM * 2 + RESIZER_REM) * 16;
  const minSplit = usableWidth > MIN_PANEL_PX * 2 ? MIN_PANEL_PX / usableWidth : 0.5;
  const displaySplit =
    usableWidth > MIN_PANEL_PX * 2
      ? Math.min(Math.max(layout.split, minSplit), 1 - minSplit)
      : 0.5;

  const splitFromPointer = (clientX: number): number | null => {
    const stage = stageRef.current;
    if (stage === null) return null;
    const rect = stage.getBoundingClientRect();
    const usable = rect.width - (STAGE_GAP_REM * 2 + RESIZER_REM) * 16;
    if (usable <= MIN_PANEL_PX * 2) return null;
    const min = MIN_PANEL_PX / usable;
    const left =
      clientX - rect.left - STAGE_GAP_REM * 16 - (RESIZER_REM * 16) / 2;
    return Math.min(Math.max(left / usable, min), 1 - min);
  };

  const onResizeStart = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (event.button !== 0) return;
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.focus();
    event.preventDefault();
  };

  const onResizeMove = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (!dragging.current) return;
    const next = splitFromPointer(event.clientX);
    if (next !== null) updateLayout({ ...layoutRef.current, split: next }, false);
  };

  const onResizeEnd = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (!dragging.current) return;
    dragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    saveLayout(layoutRef.current);
  };

  const onResizeKey = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
    const step = event.shiftKey ? 0.1 : 0.03;
    // The keys move what the learner sees. The stored value keeps the intent for wider screens.
    let next: number | null = null;
    if (event.key === 'ArrowLeft') next = displaySplit - step;
    else if (event.key === 'ArrowRight') next = displaySplit + step;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = 1;
    if (next === null) return;
    event.preventDefault();
    // The stored split is the learner's choice. The current width clamps only the display.
    const stored = Math.min(Math.max(next, 0.15), 0.85);
    updateLayout({ ...layoutRef.current, split: stored });
  };

  const arrowHead = (active: boolean): string =>
    active ? 'url(#arrow-composition-active)' : 'url(#arrow-composition)';
  const values = visibleValues(state);
  const shown = (value: number | null): string =>
    value === null ? t('visual.pending') : String(value);

  const codeLines = [
    { active: state.step >= 1, text: `const f = (x: number): number => ${visual.model.factor} * x;` },
    { active: state.step >= 2, text: `const g = (y: number): number => y + ${visual.model.offset};` },
    { active: state.step >= LAST_STEP, text: 'const h = (x: number): number => g(f(x));' },
  ];

  const trace =
    state.step === 0
      ? t('visual.traceStart', { a: values.a })
      : state.step === 1
        ? t('visual.traceMiddle', { a: values.a, b: shown(values.b) })
        : state.step < LAST_STEP
          ? t('visual.traceEnd', { a: values.a, b: shown(values.b), c: shown(values.c) })
          : t('visual.traceDirect', { a: values.a, c: shown(values.c) });

  const toggleExpanded = (): void => {
    updateLayout({ ...layoutRef.current, expanded: !layoutRef.current.expanded });
  };

  const restoreLayout = (): void => {
    setFocused(false);
    updateLayout({ expanded: false, split: DEFAULT_SPLIT });
  };

  const changeInput = (next: number): void => {
    setPlaying(false);
    setState(withInput(visual.model, next));
  };

  return (
    <section
      ref={sectionRef}
      className={`lesson-section composition-lab${expanded ? ' is-expanded' : ''}${focused ? ' is-focused' : ''}${twoColumn ? ' is-two-column' : ''}`}
      aria-labelledby={titleId}
      role={focused ? 'dialog' : undefined}
      aria-modal={focused ? true : undefined}
    >
      <div className="section-head">
        <h3 id={titleId}>{pick(visual.title)}</h3>
        <span className="section-count mono">{t('chapter.exampleSteps', { count: COMPOSITION_STEPS })}</span>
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
            disabled={state.step === LAST_STEP}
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
            disabled={reduced || state.step === LAST_STEP}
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

      <div
        ref={stageRef}
        className="composition-stage"
        style={
          twoColumn
            ? { gridTemplateColumns: `${displaySplit}fr ${RESIZER_REM}rem ${1 - displaySplit}fr` }
            : undefined
        }
      >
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
          <marker id="arrow-composition-active" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" className="composition-arrow-head is-active" />
          </marker>
        </defs>

        <line
          className={state.step >= 1 ? 'composition-arrow is-active' : 'composition-arrow'}
          x1="126"
          y1="80"
          x2="284"
          y2="80"
          markerEnd={arrowHead(state.step >= 1)}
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
          markerEnd={arrowHead(state.step >= 2)}
        />
        <text className="composition-arrow-label" x="435" y="66" textAnchor="middle">
          g
        </text>

        <path
          className={state.step >= LAST_STEP ? 'composition-arrow is-active' : 'composition-arrow'}
          d="M90 122 C 90 182, 550 182, 550 122"
          fill="none"
          markerEnd={arrowHead(state.step >= LAST_STEP)}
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

        <div
          ref={handleRef}
          className="composition-resizer"
          role="separator"
          aria-orientation="vertical"
          aria-label={t('layout.resize')}
          aria-valuenow={Math.round(displaySplit * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          title={t('layout.resizeHint')}
          tabIndex={0}
          onPointerDown={onResizeStart}
          onPointerMove={onResizeMove}
          onPointerUp={onResizeEnd}
          onPointerCancel={onResizeEnd}
          onKeyDown={onResizeKey}
        >
          <span className="composition-resizer-grip" aria-hidden="true" />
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
