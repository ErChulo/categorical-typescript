/** Show text from the content files. A part between backticks is code; other marks stay as text. */
export function InlineText({ text }: { text: string }) {
  return text.split(/(``.+?``|`[^`]+`)/s).map((part, index) =>
    index % 2 === 0 ? (
      part
    ) : (
      <code className="inline-code" key={index}>
        {part.startsWith('``') ? part.slice(2, -2).trim() : part.slice(1, -1)}
      </code>
    ),
  );
}
