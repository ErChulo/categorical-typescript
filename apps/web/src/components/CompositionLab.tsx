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
import { CodeLine } from '../highlight/CodeLine.tsx';
import { PathSample, Traveller } from './DiagramFigure.tsx';
import { TRAVEL_MS } from './figureLayout.ts';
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
export function CompositionLab({
  visual,
  headingId,
}: {
  visual: CompositionVisual;
  headingId?: string;
}) {
  const { t, pick } = useI18n();
  const [state, setState] = useState<CompositionState>(() => initialState(visual.model));
  const [guess, setGuess] = useState('');
  const [playing, setPlaying] = useState(false);
  /** The step whose arrow shows a moving value. Only Next and Play start it. */
  const [moving, setMoving] = useState<number | null>(null);
  const [layout, setLayout] = useState<LayoutPreference>(readLayout);
  const [focused, setFocused] = useState(false);
  const [twoColumn, setTwoColumn] = useState(false);
  const [stageWidth, setStageWidth] = useState(0);
  const reduced = usePrefersReducedMotion();
  const inputId = useId();
  const ownId = useId();
  const titleId = headingId ?? ownId;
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
        'summary, button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
      setMoving(state.step + 1);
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

  // The drawing uses the same signs as the lesson figures: a box for each object with its value
  // inside, path 1 as a solid line and path 2 as a dashed line.
  const figureWidth = twoColumn ? usableWidth * displaySplit : stageWidth;
  const narrow = figureWidth > 0 && figureWidth < 560;
  const view = narrow
    ? { width: 320, height: 190, xs: [46, 160, 274], y: 56, half: 38, tall: 26, low: 142 }
    : { width: 640, height: 205, xs: [70, 320, 570], y: 62, half: 52, tall: 28, low: 162 };
  const arrowClass = (active: boolean, path: 'first' | 'second'): string =>
    `composition-arrow is-${path}${active ? ' is-active' : ''}`;
  const direct = `M${view.xs[0]} ${view.y + view.tall + 3} C ${view.xs[0]} ${view.low}, ${view.xs[2]} ${view.low}, ${view.xs[2]} ${view.y + view.tall + 4}`;
  // The path of the value for the step that the learner started: f, g, or h.
  const legStart = view.xs[(moving ?? 1) - 1] ?? 0;
  const legEnd = view.xs[moving ?? 1] ?? 0;
  const leg =
    moving === null || moving > LAST_STEP
      ? null
      : moving === LAST_STEP
        ? direct
        : `M${legStart + view.half + 3} ${view.y} L${legEnd - view.half - 4} ${view.y}`;
  // `h` arrives at a value that is already there: the two paths agree.
  const arrivesAt = moving === LAST_STEP ? null : moving;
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
    setMoving(null);
    setPlaying(false);
    setGuess('');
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
        <h3 id={titleId} tabIndex={-1}>{pick(visual.title)}</h3>
        <span className="section-count mono">{t('chapter.exampleSteps', { count: COMPOSITION_STEPS })}</span>
      </div>
      <p>{pick(visual.caption)}</p>

      <div className="composition-controls">
        <label htmlFor={inputId}>{t('visual.input')}</label>
        <input
          id={inputId}
          type="range"
          min={visual.model.min}
          max={visual.model.max}
          step={visual.model.stride ?? 1}
          value={state.input}
          onChange={(event) => {
            changeInput(Number(event.target.value));
          }}
        />
        <output htmlFor={inputId} className="composition-input-value mono">
          {state.input}
        </output>
      </div>
      <div className="composition-prediction">
        <label htmlFor={`${inputId}-guess`}>{t('visual.predict', { a: values.a })}</label>
        <input
          id={`${inputId}-guess`}
          className="input input-narrow"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={guess}
          disabled={values.c !== null}
          onChange={(event) => {
            setGuess(event.target.value);
          }}
        />
        <span role="status">
          {values.c !== null &&
            guess.trim() !== '' &&
            t(Number(guess) === values.c ? 'visual.predictRight' : 'visual.predictWrong', {
              guess: guess.trim(),
              c: values.c,
            })}
        </span>
      </div>

      <div className="composition-buttons">
        <button
          type="button"
          className="button"
          disabled={state.step === LAST_STEP}
          onClick={() => {
            setState((current) => nextStep(current));
            setMoving(state.step + 1);
          }}
        >
          {t('visual.next')}
        </button>
        <button
          type="button"
          className="button button-ghost"
          disabled={state.step === 0}
          onClick={() => {
            setPlaying(false);
            setMoving(null);
            setState((current) => previousStep(current));
          }}
        >
          {t('visual.previous')}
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
            setMoving(null);
            setState((current) => resetStep(current));
          }}
        >
          {t('visual.reset')}
        </button>
        <details className="composition-size">
          <summary>{t('layout.controls')}</summary>
          <div className="composition-panel-controls">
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
        </details>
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
        className={narrow ? 'composition-diagram is-narrow' : 'composition-diagram'}
        viewBox={`0 0 ${view.width} ${view.height}`}
        role="img"
        aria-label={trace}
      >
        <defs>
          {(['first', 'second'] as const).map((path) => (
            <marker
              key={path}
              id={`arrow-composition-${path}`}
              markerWidth="10"
              markerHeight="9"
              refX="9"
              refY="4.5"
              orient="auto"
              markerUnits="userSpaceOnUse"
            >
              <path
                d="M0,0 L10,4.5 L0,9 Z"
                className={`composition-arrow-head is-${path}`}
              />
            </marker>
          ))}
        </defs>

        {(['f', 'g'] as const).map((name, index) => {
          const active = state.step >= index + 1;
          const from = (view.xs[index] ?? 0) + view.half + 3;
          const to = (view.xs[index + 1] ?? 0) - view.half - 4;
          return (
            <g key={name}>
              <line
                className={arrowClass(active, 'first')}
                x1={from}
                y1={view.y}
                x2={to}
                y2={view.y}
                markerEnd="url(#arrow-composition-first)"
              />
              <text className="composition-arrow-label" x={(from + to) / 2} y={view.y - 10} textAnchor="middle">
                {name}
              </text>
            </g>
          );
        })}

        <path
          className={arrowClass(state.step >= LAST_STEP, 'second')}
          d={direct}
          fill="none"
          markerEnd="url(#arrow-composition-second)"
        />
        <text className="composition-arrow-label" x={view.xs[1]} y={view.low + 6} textAnchor="middle">
          h = g ∘ f
        </text>

        {[
          { name: 'A', value: shown(values.a) },
          { name: 'B', value: shown(values.b) },
          { name: 'C', value: shown(values.c) },
        ].map((node, index) => (
          <g key={node.name} className="composition-node">
            {visual.names?.[index] !== undefined && (
              <text className="composition-node-role" x={view.xs[index]} y={view.y - view.tall - 8} textAnchor="middle">
                {pick(visual.names[index])}
              </text>
            )}
            <rect
              x={(view.xs[index] ?? 0) - view.half}
              y={view.y - view.tall}
              width={view.half * 2}
              height={view.tall * 2}
              rx="2"
              className={state.step >= index ? 'composition-box is-active' : 'composition-box'}
            />
            <text className="composition-node-name" x={view.xs[index]} y={view.y - 5} textAnchor="middle">
              {node.name}
            </text>
            <text
              key={leg !== null && index === arrivesAt ? `moving-${moving}` : 'still'}
              className={
                [
                  'composition-node-value',
                  leg !== null && index === arrivesAt && 'is-arriving',
                  visual.unit !== undefined && node.value !== t('visual.pending') && 'is-money',
                ]
                  .filter(Boolean)
                  .join(' ')
              }
              style={leg !== null && index === arrivesAt ? { animationDelay: `${TRAVEL_MS}ms` } : undefined}
              x={view.xs[index]}
              y={view.y + 16}
              textAnchor="middle"
            >
              {node.value}
            </text>
          </g>
        ))}
        {leg !== null && <Traveller key={moving} path={leg} second={moving === LAST_STEP} />}
      </svg>

      {visual.unit !== undefined && <p className="diagram-unit">{pick(visual.unit)}</p>}
      <ul className="diagram-paths composition-paths">
        <li>
          <PathSample role="first" /> {t('figure.path', { index: 1 })} <code>f</code> {t('figure.then')}{' '}
          <code>g</code>
          {values.c !== null && <strong> = {values.c}</strong>}
        </li>
        <li>
          <PathSample role="second" /> {t('figure.path', { index: 2 })} <code>h</code>
          {state.step >= LAST_STEP && <strong> = {values.c}</strong>}
        </li>
      </ul>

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
            <CodeLine text={line.text} />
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
