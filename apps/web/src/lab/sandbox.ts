/**
 * Runs the JavaScript of a learner away from the page (ADR 0030, OI-007).
 *
 * The program can come from an imported project, so it is not trusted. Three walls hold it:
 * 1. an iframe with `sandbox="allow-scripts"`: its origin is opaque, so it has no access to the
 *    page, its storage or its cookies;
 * 2. a content security policy with `default-src 'none'`: no network, no image, no `eval`;
 * 3. a worker in that frame: a loop without an end does not stop the page, and the time limit
 *    removes the frame and the worker.
 * The only way out is text. The page shows it as text and never uses it as a result of the course.
 */

export const RUN_LIMIT_MS = 3000;
const MAX_LINES = 200;
const MAX_LINE_LENGTH = 500;

export interface RunResult {
  readonly status: 'done' | 'error' | 'timeout';
  readonly lines: readonly string[];
}

const POLICY = "default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:";

/**
 * The first script of the worker. It keeps the one channel, then imports the program. It is a classic
 * script, because a browser refuses a module worker from an opaque origin. The function keeps its
 * names away from the program.
 */
const BOOT = `(() => {
const send = self.postMessage.bind(self);
for (let scope = self; scope !== null; scope = Object.getPrototypeOf(scope)) delete scope.postMessage;
let left = ${MAX_LINES};
const show = (value) => {
  if (typeof value === 'string') return value;
  try { return JSON.stringify(value) ?? String(value); } catch { return String(value); }
};
self.console = {
  log: (...values) => {
    if (left > 0) send({ line: values.map(show).join(' ').slice(0, ${MAX_LINE_LENGTH}) });
    left -= 1;
  },
};
self.onmessage = async (event) => {
  try {
    await import(event.data);
    send({ status: 'done' });
  } catch (error) {
    send({ line: String(error).slice(0, ${MAX_LINE_LENGTH}) });
    send({ status: 'error' });
  }
};
})();`;

const FRAME = `<!doctype html><meta http-equiv="Content-Security-Policy" content="${POLICY}"><script>
const file = (text) => URL.createObjectURL(new Blob([text], { type: 'text/javascript' }));
addEventListener('message', (event) => {
  if (event.source !== parent) return;
  const worker = new Worker(file(event.data.boot));
  worker.onmessage = (reply) => parent.postMessage(reply.data, '*');
  worker.onerror = (error) => parent.postMessage({ line: String(error.message), status: 'error' }, '*');
  worker.postMessage(file(event.data.program));
}, { once: true });
</script>`;

export function runProgram(program: string, limit = RUN_LIMIT_MS): Promise<RunResult> {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');
    const lines: string[] = [];
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.hidden = true;
    frame.srcdoc = FRAME;

    const finish = (status: RunResult['status']): void => {
      window.clearTimeout(timer);
      window.removeEventListener('message', receive);
      frame.remove();
      resolve({ status, lines });
    };
    const receive = (event: MessageEvent<unknown>): void => {
      if (event.source !== frame.contentWindow || typeof event.data !== 'object' || event.data === null) return;
      const { line, status } = event.data as { line?: unknown; status?: unknown };
      if (typeof line === 'string' && lines.length <= MAX_LINES) lines.push(line.slice(0, MAX_LINE_LENGTH));
      if (status === 'done' || status === 'error') finish(status);
    };
    const timer = window.setTimeout(() => {
      finish('timeout');
    }, limit);

    window.addEventListener('message', receive);
    frame.addEventListener('load', () => {
      frame.contentWindow?.postMessage({ boot: BOOT, program }, '*');
    });
    document.body.append(frame);
  });
}
