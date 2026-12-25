import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { GRADED_PROBLEMS } from './content/graded.ts';
import { loadLessons } from './content/lessons.ts';
import './styles.css';

const ContentErrorPage = lazy(() =>
  import('./components/ContentErrorPage.tsx').then((page) => ({ default: page.ContentErrorPage })),
);

// A page file of an older release is not on the server after a deploy. One reload gets the new release.
// Without a connection the reload would fail too, so the page then shows its own message.
const RELOADED = 'ct.reloaded';
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem(RELOADED) ?? 0);
  if (!navigator.onLine || Date.now() - last < 60_000) return;
  sessionStorage.setItem(RELOADED, String(Date.now()));
  event.preventDefault();
  window.location.reload();
});

// The lessons of a direct link start to load together with the page, not after it.
const asked = /\/(?:chapter|preview)\/(M\d\d)/.exec(window.location.href)?.[1];
if (asked !== undefined) loadLessons(asked).catch(() => undefined);

const container = document.getElementById('root');
if (container === null) throw new Error('Root element is missing.');

createRoot(container).render(
  <StrictMode>
    {GRADED_PROBLEMS.length === 0 ? (
      <App />
    ) : (
      <Suspense fallback={null}>
        <ContentErrorPage problems={GRADED_PROBLEMS} />
      </Suspense>
    )}
  </StrictMode>,
);
