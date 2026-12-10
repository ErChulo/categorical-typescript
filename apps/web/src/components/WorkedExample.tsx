export interface WorkedStep {
  readonly command: string;
  readonly comment: string;
}

/** The worked example of a lesson: commands in a left column, explanations beside them. */
export function WorkedExample({
  heading,
  intro,
  steps,
  notes,
}: {
  heading: string;
  intro: string;
  steps: readonly WorkedStep[];
  notes: readonly string[];
}) {
  return (
    <section className="lesson-section">
      <h3>{heading}</h3>
      <p>{intro}</p>

      <ol className="example-steps">
        {steps.map((step, index) => (
          <li className="example-step" key={index}>
            <p className="example-cmd">
              <span className="example-num" aria-hidden="true">
                {index + 1}.
              </span>
              <span className="example-code">{step.command}</span>
            </p>
            <p className="example-note">{step.comment}</p>
          </li>
        ))}
      </ol>

      {notes.length > 0 && (
        <ul className="step-comment">
          {notes.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
