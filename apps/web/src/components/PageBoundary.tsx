import { Component, Suspense, type ReactNode } from 'react';
import { useI18n } from '../i18n/index.tsx';

/** The page file or a lesson did not load. The rest of the application continues to work. */
class LoadError extends Component<{ page: string; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  /** Another page gets its own try. The pages below keep their state. */
  override componentDidUpdate(before: { page: string }): void {
    if (before.page !== this.props.page && this.state.failed) this.setState({ failed: false });
  }

  override render(): ReactNode {
    return this.state.failed ? <NotLoaded /> : this.props.children;
  }
}

function NotLoaded() {
  const { t } = useI18n();
  return (
    <div className="stack">
      <h1>{t('load.title')}</h1>
      <p>{t('load.body')}</p>
      <p>
        <button type="button" className="button" onClick={() => window.location.reload()}>
          {t('load.again')}
        </button>
      </p>
    </div>
  );
}

/** Each page is a separate file. This shows a short wait, or a message with one action. */
export function PageBoundary({ page, children }: { page: string; children: ReactNode }) {
  return (
    <LoadError page={page}>
      <Suspense fallback={<p className="loading">…</p>}>{children}</Suspense>
    </LoadError>
  );
}
