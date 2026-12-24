import type { CallClosing } from "../lib/types";
import { CopyButton } from "./ChatMessages";

interface CallClosingPanelProps {
  closing: CallClosing | null;
  loading: boolean;
  error: string | null;
  onGenerate: () => void;
}

const PARTS: { key: keyof Omit<CallClosing, "createdAt">; label: string }[] = [
  { key: "questionSummary", label: "질문 요약" },
  { key: "flow", label: "카드 흐름" },
  { key: "confirmed", label: "확인된 정보" },
  { key: "considerations", label: "현실 고려" },
  { key: "closingLine", label: "마무리 멘트" },
];

/** The wrap-up, sent to the chat as one message. */
export function CallClosingPanel({ closing, loading, error, onGenerate }: CallClosingPanelProps) {
  if (!closing && !loading && !error) return null;
  const parts = closing ? PARTS.filter((p) => closing[p.key]) : [];
  const message = closing ? parts.map((p) => closing[p.key]).join("\n") : "";

  return (
    <section className="call-closing">
      <div className="call-core__head">
        <h3>👋 상담 마무리 메시지</h3>
        {message && <CopyButton text={message} label="메시지 복사" />}
      </div>

      {loading && (
        <div className="call-loading" role="status">
          <span className="call-spinner" aria-hidden="true" />
          <span>지금까지의 상담으로 마무리 메시지를 만드는 중이에요…</span>
        </div>
      )}

      {closing && (
        <ol className="call-closing__parts">
          {parts.map((p) => (
            <li key={p.key}>
              <span className="call-closing__label">{p.label}</span>
              <span>{closing[p.key]}</span>
            </li>
          ))}
        </ol>
      )}

      {error && !loading && (
        <div className="call-error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn" onClick={onGenerate}>
            다시 시도
          </button>
        </div>
      )}
    </section>
  );
}
