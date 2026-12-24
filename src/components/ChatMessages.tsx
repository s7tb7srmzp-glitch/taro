import { useState } from "react";

/** Blank lines separate chat messages: each paragraph is pasted into the chat on its own. */
export function splitMessages(text: string): string[] {
  return text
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
