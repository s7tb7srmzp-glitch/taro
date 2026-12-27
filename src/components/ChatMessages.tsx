import { useState } from "react";

/** Blank lines separate chat messages: each paragraph is pasted into the chat on its own. */
/** A title on its own line, such as "이 매수자 · 완드 8" or "종합", that belongs to the paragraph after it. */
const LONE_TITLE = /(^|\n\s*\n)[ \t]*((?:[^\n.!?]{1,40} · [^\n.!?]{1,20})|종합|조언|질문에 대한 답)[ \t]*\n\s*\n(?=\s*\S)/g;

export function splitMessages(text: string): string[] {
  return text
    .replace(LONE_TITLE, "$1$2\n")
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean);
}

export function CopyButton({ text, label = "복사" }: { text: string; label?: string }) {
  const [state, setState] = useState<{ text: string; ok: boolean } | null>(null);
  const done = state?.text === text ? state : null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState({ text, ok: true });
    } catch {
      setState({ text, ok: false });
    }
  }

  return (
    <button type="button" className="btn btn--ghost chat-copy no-print" onClick={copy}>
      {done ? (done.ok ? "복사됨 ✓" : "복사 실패 · 길게 눌러 복사") : label}
    </button>
  );
}

/** A reply shown the way it will be sent: one bubble per message, each with its own copy button. */
export function ChatMessages({ text }: { text: string }) {
  return (
    <ul className="chat-messages">
      {splitMessages(text).map((message, i) => (
        <li key={`${i}-${message}`} className="chat-messages__item">
          <p>{message}</p>
          <CopyButton text={message} />
        </li>
      ))}
    </ul>
  );
}
