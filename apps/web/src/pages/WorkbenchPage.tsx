import { useI18n } from '../i18n/index.tsx';

const STAGES = [
  'requirement',
  'annotation',
  'logic',
  'model',
  'types',
  'code',
  'tests',
] as const;

export function WorkbenchPage() {
  const { t, lang } = useI18n();

  return (
    <div className="stack">
      <header className="page-head">
        <h1>{t('workbench.title')}</h1>
        <p className="lead">{t('workbench.lead')}</p>
      </header>

      <p className="banner" role="status">
        {t('workbench.status')}
      </p>

      <section className="panel">
        <h2>{lang === 'es' ? 'Recorrido' : 'Pipeline'}</h2>
        <ol className="pipeline">
          {STAGES.map((stage, index) => (
            <li key={stage}>
              <span className="step-index mono">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3 className="module-title">{t(`workbench.stage.${stage}`)}</h3>
                <p className="small muted">{t('workbench.stage.note')}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel prose">
        <h2>{lang === 'es' ? 'Ejemplo de entrada' : 'Sample input'}</h2>
        <p className="muted small">
          {lang === 'es'
            ? 'Regla ficticia, solo para mostrar la forma de la entrada.'
            : 'Fictional rule, shown only to demonstrate the input shape.'}
        </p>
        <pre className="code-block">
          <code>
            {lang === 'es'
              ? 'Un participante adquiere el derecho a la pensión\ncuando su servicio acreditado alcanza 5 años\nantes de la fecha de terminación.'
              : 'A participant vests in the pension\nwhen credited service reaches 5 years\nbefore the termination date.'}
          </code>
        </pre>
      </section>
    </div>
  );
}
