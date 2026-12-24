import { CopyButton, splitMessages } from "./ChatMessages";

/** Sections of a reply that are meant to be sent to the client, in the order they arrive. */
const SENDABLE = new Set([
  "핵심결론",
  "상세설명",
  "가이드",
  "카드해석",
  "할말",
  "다음질문",
]);

/** Messages finished so far, and the one still being written. */
export function previewMessages(raw: string): { done: string[]; current: string } {
  // A delimiter that is still arriving ("===카드") is not part of the text.
  const parts = raw.replace(/\n={1,3}[^=\n]*={0,2}$/, "").split(/===\s*([^=\n]+?)\s*===/);
  const done: string[] = [];
  let current = "";
  for (let i = 1; i < parts.length; i += 2) {
    if (!SENDABLE.has(parts[i])) continue;
    const messages = splitMessages(parts[i + 1] ?? "").filter((m) => m !== "없음");
    // Only the very last section can still be growing.
    if (i + 2 >= parts.length) current = messages.pop() ?? "";
    done.push(...messages);
  }
  return { done, current };
}

/** Shows a reply while it is being written; finished messages can already be copied and sent. */
export function StreamPreview({ text }: { text: string }) {
  const { done, current } = previewMessages(text);
  if (done.length === 0 && !current) return null;
  return (
    <ul className="chat-messages chat-messages--streaming" aria-label="작성 중인 답변">
      {done.map((message, i) => (
        <li key={i} className="chat-messages__item">
          <p>{message}</p>
          <CopyButton text={message} />
        </li>
      ))}
      {current && (
        <li className="chat-messages__item">
          <p>{current} ✍️</p>
        </li>
      )}
    </ul>
  );
}
