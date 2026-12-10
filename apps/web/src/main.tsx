import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { ContentErrorPage } from './components/ContentErrorPage.tsx';
import { CONTENT_PROBLEMS } from './content/index.ts';
import './styles.css';

const container = document.getElementById('root');
if (container === null) throw new Error('Root element is missing.');

createRoot(container).render(
  <StrictMode>
    {CONTENT_PROBLEMS.length === 0 ? (
      <App />
    ) : (
      <ContentErrorPage problems={CONTENT_PROBLEMS} />
    )}
  </StrictMode>,
);
