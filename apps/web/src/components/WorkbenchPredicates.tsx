import { useMemo, useState } from 'react';
import {
  MAX_IDENTIFIER_LENGTH,
  MAX_LITERAL_LENGTH,
  PREDICATE_COMBINATORS,
  PREDICATE_OPERATOR_SYMBOLS,
  PREDICATE_VALUE_TYPES,
  addPredicate,
  addPredicateCondition,
  addPredicateInput,
  evaluatePredicate,
  formatPredicateLiteral,
  identifierFromTerm,
  operatorsForValueType,
  predicateTypeScript,
  removePredicate,
  removePredicateCondition,
  removePredicateInput,
  setPredicateCombinator,
  staleAnnotations,
  type Annotation,
  type PredicateCombinator,
  type PredicateDefinition,
  type PredicateOperator,
  type PredicateValueType,
  type WorkbenchProject,
} from '@ct/course-core';
import { CodeBlock } from '../highlight/CodeBlock.tsx';
import { useI18n } from '../i18n/index.tsx';

function stamp(): string {
  return new Date().toISOString();
}

function nextId(items: readonly { readonly id: string }[], prefix: string): string {
  const pattern = new RegExp(`^${prefix}(\\d+)$`);
  const highest = items.reduce((max, item) => {
    const match = pattern.exec(item.id);
    return match === null ? max : Math.max(max, Number(match[1]));
  }, 0);
  return `${prefix}${String(highest + 1).padStart(2, '0')}`;
}

function PredicateCard({
  project,
  predicate,
  annotation,
  staleIds,
  onChange,
}: {
  project: WorkbenchProject;
  predicate: PredicateDefinition;
  annotation: Annotation | undefined;
  staleIds: ReadonlySet<string>;
  onChange: (project: WorkbenchProject) => void;
}) {
  const { t } = useI18n();

  const [inputAnnotationId, setInputAnnotationId] = useState('');
  const [inputName, setInputName] = useState('');
  const [inputType, setInputType] = useState<PredicateValueType>('number');
  const [inputError, setInputError] = useState<string | null>(null);

  const [conditionInputId, setConditionInputId] = useState('');
  const [conditionOperator, setConditionOperator] = useState<PredicateOperator>('eq');
  const [conditionValue, setConditionValue] = useState('');
  const [conditionError, setConditionError] = useState<string | null>(null);

  const [caseValues, setCaseValues] = useState<Record<string, string>>({});

  const hasAttributeAnnotations = project.annotations.some((item) => item.role === 'attribute');
  const availableInputAnnotations = project.annotations.filter(
    (item) =>
      item.role === 'attribute' &&
      !predicate.inputs.some((input) => input.annotationId === item.id),
  );
  const availableConditionInputs = predicate.inputs;
  const selectedConditionInput = predicate.inputs.find((item) => item.id === conditionInputId);
  const conditionOperators = selectedConditionInput
    ? operatorsForValueType(selectedConditionInput.type)
    : [];
  const usedInputIds = new Set(predicate.conditions.map((condition) => condition.inputId));
  const sampleInputs = predicate.inputs.filter((input) => usedInputIds.has(input.id));
  const preview = useMemo(
    () => predicateTypeScript(predicate, project),
    [predicate, project],
  );
  const staleOwner = staleIds.has(predicate.annotationId);
  const staleInput = predicate.inputs.some((input) => staleIds.has(input.annotationId));
  const stale = staleOwner || staleInput;
  const evaluation = evaluatePredicate(predicate, caseValues);

  function changeInputAnnotation(value: string): void {
    setInputAnnotationId(value);
    const source = project.annotations.find((item) => item.id === value);
    if (source !== undefined) setInputName(identifierFromTerm(source.term));
  }

  function addInput(): void {
    const result = addPredicateInput(
      project,
      predicate.id,
      { annotationId: inputAnnotationId, name: inputName.trim(), type: inputType },
      nextId(predicate.inputs, 'IN-'),
      stamp(),
    );
    if (!result.ok) {
      setInputError(result.error);
      return;
    }
    onChange(result.project);
    setInputAnnotationId('');
    setInputName('');
    setInputType('number');
    setInputError(null);
  }

  function changeConditionInput(value: string): void {
    setConditionInputId(value);
    setConditionValue('');
    setConditionOperator('eq');
  }

  function removeInput(inputId: string): void {
    if (conditionInputId === inputId) {
      setConditionInputId('');
      setConditionOperator('eq');
      setConditionValue('');
      setConditionError(null);
    }
    setCaseValues({});
    onChange(removePredicateInput(project, predicate.id, inputId, stamp()));
  }

  function addCondition(): void {
    const result = addPredicateCondition(
      project,
      predicate.id,
      { inputId: conditionInputId, operator: conditionOperator, value: conditionValue },
      nextId(predicate.conditions, 'CO-'),
      stamp(),
    );
    if (!result.ok) {
      setConditionError(result.error);
      return;
    }
    onChange(result.project);
    setConditionValue('');
    setConditionError(null);
  }

  return (
    <li className="predicate-card">
      <div className="predicate-head">
        <strong>{annotation?.term ?? predicate.annotationId}</strong>
        <span className="mono small muted">{predicate.name}</span>
        {stale && <span className="tag tag-warn">{t('workbench.stale')}</span>}
        <button
          type="button"
          className="button button-ghost button-small"
          onClick={() => onChange(removePredicate(project, predicate.id, stamp()))}
        >
          {t('workbench.predicates.remove')}
        </button>
      </div>

      <h3 className="predicate-subhead">{t('workbench.predicates.inputs')}</h3>
      {predicate.inputs.length === 0 ? (
        <p className="small muted">{t('workbench.predicates.noInputs')}</p>
      ) : (
        <ul className="predicate-items">
          {predicate.inputs.map((input) => {
            const source = project.annotations.find((item) => item.id === input.annotationId);
            return (
              <li key={input.id}>
                <span>{source?.term ?? input.annotationId}</span>
                <code>{input.name}</code>
                <span className="tag">{input.type}</span>
                {!usedInputIds.has(input.id) && (
                  <span className="tag">{t('workbench.predicates.unused')}</span>
                )}
                {staleIds.has(input.annotationId) && (
                  <span className="tag tag-warn">{t('workbench.stale')}</span>
                )}
                <button
                  type="button"
                  className="button button-ghost button-small"
                  onClick={() => removeInput(input.id)}
                >
                  {t('workbench.predicates.removeInput')}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {availableInputAnnotations.length === 0 ? (
        <p className="small muted">
          {hasAttributeAnnotations
            ? t('workbench.predicates.allAttributesUsed')
            : t('workbench.predicates.needAttribute')}
        </p>
      ) : (
        <div className="form-row">
          <label className="form-field">
            <span>{t('workbench.predicates.inputTerm')}</span>
            <select
              className="select"
              value={inputAnnotationId}
              onChange={(event) => changeInputAnnotation(event.target.value)}
            >
              <option value="">{t('workbench.predicates.pickAttribute')}</option>
              {availableInputAnnotations.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.term}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span>{t('workbench.predicates.fieldName')}</span>
            <input
              className="input"
              type="text"
              maxLength={MAX_IDENTIFIER_LENGTH}
              value={inputName}
              onChange={(event) => setInputName(event.target.value)}
            />
          </label>
          <label className="form-field">
            <span>{t('workbench.predicates.valueType')}</span>
            <select
              className="select"
              value={inputType}
              onChange={(event) => {
                const value = event.target.value;
                if (PREDICATE_VALUE_TYPES.includes(value as PredicateValueType)) {
                  setInputType(value as PredicateValueType);
                }
              }}
            >
              {PREDICATE_VALUE_TYPES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="button"
            disabled={inputAnnotationId === '' || inputName.trim() === ''}
            onClick={addInput}
          >
            {t('workbench.predicates.addInput')}
          </button>
        </div>
      )}
      {inputError !== null && (
        <p className="small warn-text" role="alert">
          {inputError}
        </p>
      )}
      <p className="small muted">{t('workbench.predicates.inputCascade')}</p>

      <h3 className="predicate-subhead">{t('workbench.predicates.conditions')}</h3>
      {predicate.inputs.length === 0 ? (
        <p className="small muted">{t('workbench.predicates.needInput')}</p>
      ) : (
        <>
          {predicate.conditions.length === 0 ? (
            <p className="small muted">{t('workbench.predicates.noConditions')}</p>
          ) : (
            <ul className="predicate-items">
              {predicate.conditions.map((condition) => {
                const input = predicate.inputs.find((item) => item.id === condition.inputId);
                return (
                  <li key={condition.id}>
                    <code>
                      {input !== undefined
                        ? condition.operator === 'contains'
                          ? `${input.name}.includes(${formatPredicateLiteral(input.type, condition.value)})`
                          : `${input.name} ${PREDICATE_OPERATOR_SYMBOLS[condition.operator]} ${formatPredicateLiteral(input.type, condition.value)}`
                        : `${condition.inputId} ${PREDICATE_OPERATOR_SYMBOLS[condition.operator]} ${condition.value}`}
                    </code>
                    <button
                      type="button"
                      className="button button-ghost button-small"
                      onClick={() =>
                        onChange(
                          removePredicateCondition(project, predicate.id, condition.id, stamp()),
                        )
                      }
                    >
                      {t('workbench.predicates.removeCondition')}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="form-row">
            <label className="form-field">
              <span>{t('workbench.predicates.conditionInput')}</span>
              <select
                className="select"
                value={conditionInputId}
                onChange={(event) => changeConditionInput(event.target.value)}
              >
                <option value="">{t('workbench.predicates.pickInput')}</option>
                {availableConditionInputs.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>{t('workbench.predicates.operator')}</span>
              <select
                className="select"
                value={conditionOperator}
                disabled={selectedConditionInput === undefined}
                onChange={(event) => {
                  const value = event.target.value;
                  if (conditionOperators.includes(value as PredicateOperator)) {
                    setConditionOperator(value as PredicateOperator);
                  }
                }}
              >
                {conditionOperators.map((item) => (
                  <option key={item} value={item}>
                    {PREDICATE_OPERATOR_SYMBOLS[item]}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>{t('workbench.predicates.value')}</span>
              {selectedConditionInput?.type === 'boolean' ? (
                <select
                  className="select"
                  value={conditionValue}
                  onChange={(event) => setConditionValue(event.target.value)}
                >
                  <option value="">{t('workbench.predicates.pickValue')}</option>
                  <option value="true">true</option>
                  <option value="false">false</option>
                </select>
              ) : (
                <input
                  className="input"
                  type="text"
                  inputMode={selectedConditionInput?.type === 'number' ? 'decimal' : 'text'}
                  maxLength={MAX_LITERAL_LENGTH}
                  value={conditionValue}
                  onChange={(event) => setConditionValue(event.target.value)}
                />
              )}
            </label>
            <button
              type="button"
              className="button"
              disabled={
                conditionInputId === '' || conditionValue.trim() === ''
              }
              onClick={addCondition}
            >
              {t('workbench.predicates.addCondition')}
            </button>
          </div>
          {conditionError !== null && (
            <p className="small warn-text" role="alert">
              {conditionError}
            </p>
          )}
        </>
      )}

      {predicate.conditions.length >= 2 && (
        <label className="form-field form-field-inline">
          <span>{t('workbench.predicates.combine')}</span>
          <select
            className="select"
            value={predicate.combinator}
            onChange={(event) => {
              const value = event.target.value;
              if (PREDICATE_COMBINATORS.includes(value as PredicateCombinator)) {
                onChange(
                  setPredicateCombinator(
                    project,
                    predicate.id,
                    value as PredicateCombinator,
                    stamp(),
                  ),
                );
              }
            }}
          >
            <option value="all">{t('workbench.predicates.all')}</option>
            <option value="any">{t('workbench.predicates.any')}</option>
          </select>
        </label>
      )}

      <h3 className="predicate-subhead">{t('workbench.predicates.caseTitle')}</h3>
      {preview === null ? (
        <p className="small muted">{t('workbench.predicates.incomplete')}</p>
      ) : (
        <>
          <div className="form-row">
            {sampleInputs.map((input) => {
              const source = project.annotations.find(
                (item) => item.id === input.annotationId,
              );
              const label = `${source?.term ?? input.annotationId} (${input.name})`;
              const value = caseValues[input.id] ?? '';
              return (
                <label key={input.id} className="form-field">
                  <span>{label}</span>
                  {input.type === 'boolean' ? (
                    <select
                      className="select"
                      value={value}
                      onChange={(event) =>
                        setCaseValues({ ...caseValues, [input.id]: event.target.value })
                      }
                    >
                      <option value="">{t('workbench.predicates.pickValue')}</option>
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </select>
                  ) : (
                    <input
                      className="input"
                      type="text"
                      inputMode={input.type === 'number' ? 'decimal' : 'text'}
                      value={value}
                      onChange={(event) =>
                        setCaseValues({ ...caseValues, [input.id]: event.target.value })
                      }
                    />
                  )}
                </label>
              );
            })}
          </div>
          <p className="small" role="status">
            {evaluation.ok ? (
              <>
                <strong>{t('workbench.predicates.caseResult')}:</strong>{' '}
                <span className="mono">{String(evaluation.value)}</span>
              </>
            ) : evaluation.reason === 'missing-input' ? (
              t('workbench.predicates.missingInput')
            ) : evaluation.reason === 'invalid-input' ? (
              `${t('workbench.predicates.invalidInput')} ${
                predicate.inputs.find((input) => input.id === evaluation.inputId)?.name ??
                evaluation.inputId ??
                ''
              }`
            ) : (
              t('workbench.predicates.incomplete')
            )}
          </p>
          <p className="small muted">{t('workbench.predicates.caseNote')}</p>
        </>
      )}

      {preview !== null && (
        <div className="predicate-preview">
          <h4>{t('workbench.predicates.previewTitle')}</h4>
          {stale && (
            <p className="small warn-text">{t('workbench.predicates.staleAnnotation')}</p>
          )}
          <CodeBlock text={preview} language="typescript" kind="code" />
          <p className="small muted">{t('workbench.predicates.previewNote')}</p>
        </div>
      )}
    </li>
  );
}

export function WorkbenchPredicates({
  project,
  onChange,
}: {
  project: WorkbenchProject;
  onChange: (project: WorkbenchProject) => void;
}) {
  const { t } = useI18n();
  const [predicateAnnotationId, setPredicateAnnotationId] = useState('');
  const [predicateName, setPredicateName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const staleIds = new Set(staleAnnotations(project).map((item) => item.id));
  const annotations = new Map(project.annotations.map((item) => [item.id, item] as const));
  const predicateAnnotations = project.annotations.filter(
    (item) => item.role === 'predicate' || item.role === 'rule',
  );
  const attributeAnnotations = project.annotations.filter((item) => item.role === 'attribute');
  const usedPredicateAnnotations = new Set(
    project.predicates.map((predicate) => predicate.annotationId),
  );
  const availablePredicateAnnotations = predicateAnnotations.filter(
    (item) => !usedPredicateAnnotations.has(item.id),
  );

  function changePredicateAnnotation(value: string): void {
    setPredicateAnnotationId(value);
    const source = annotations.get(value);
    if (source !== undefined) setPredicateName(identifierFromTerm(source.term));
  }

  function add(): void {
    const result = addPredicate(
      project,
      { annotationId: predicateAnnotationId, name: predicateName.trim() },
      nextId(project.predicates, 'PD-'),
      stamp(),
    );
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    onChange(result.project);
    setPredicateAnnotationId('');
    setPredicateName('');
    setFormError(null);
  }

  return (
    <>
      <p className="small muted">{t('workbench.predicates.lead')}</p>

      {predicateAnnotations.length === 0 ? (
        <p className="small muted">{t('workbench.predicates.needPredicate')}</p>
      ) : (
        <>
          {attributeAnnotations.length === 0 && (
            <p className="small muted">{t('workbench.predicates.needAttribute')}</p>
          )}
          {availablePredicateAnnotations.length > 0 && (
            <div className="form-row">
              <label className="form-field">
                <span>{t('workbench.predicates.pickPredicate')}</span>
                <select
                  className="select"
                  value={predicateAnnotationId}
                  onChange={(event) => changePredicateAnnotation(event.target.value)}
                >
                  <option value="">{t('workbench.predicates.pickPredicateOption')}</option>
                  {availablePredicateAnnotations.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.term}
                    </option>
                  ))}
                </select>
              </label>
              <label className="form-field">
                <span>{t('workbench.predicates.functionName')}</span>
                <input
                  className="input"
                  type="text"
                  maxLength={MAX_IDENTIFIER_LENGTH}
                  value={predicateName}
                  onChange={(event) => setPredicateName(event.target.value)}
                />
              </label>
              <button
                type="button"
                className="button"
                disabled={predicateAnnotationId === '' || predicateName.trim() === ''}
                onClick={add}
              >
                {t('workbench.predicates.add')}
              </button>
            </div>
          )}
          {formError !== null && (
            <p className="small warn-text" role="alert">
              {formError}
            </p>
          )}
          <p className="small muted">{t('workbench.predicates.nameHint')}</p>
        </>
      )}

      {project.predicates.length === 0 ? (
        <p className="small muted">{t('workbench.predicates.empty')}</p>
      ) : (
        <ul className="predicate-list">
          {project.predicates.map((predicate) => (
            <PredicateCard
              key={predicate.id}
              project={project}
              predicate={predicate}
              annotation={annotations.get(predicate.annotationId)}
              staleIds={staleIds}
              onChange={onChange}
            />
          ))}
        </ul>
      )}
    </>
  );
}
