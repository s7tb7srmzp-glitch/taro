import type { CallClosing } from "../lib/types";
import { CopyButton } from "./ChatMessages";

interface CallClosingPanelProps {
  closing: CallClosing | null;
  loading: boolean;
  error: string | null;
  onGenerate: () => void;
}

type PartKey = "questionSummary" | "flow" | "confirmed" | "punchline" | "considerations" | "closingLine";

const PARTS: { key: PartKey; label: string }[] = [
  { key: "questionSummary", label: "공감" },
  { key: "flow", label: "카드 흐름" },
  { key: "confirmed", label: "확인된 정보" },
  { key: "punchline", label: "핵심 한마디" },
  { key: "considerations", label: "응원" },
  { key: "closingLine", label: "인사" },
];

/** The wrap-up, sent to the chat as one message; the review request is sent on its own. */
export function CallClosingPanel({ closing, loading, error, onGenerate }: CallClosingPanelProps) {
  if (!closing && !loading && !error) return null;
  const parts = closing ? PARTS.filter((p) => closing[p.key]) : [];
  const message = closing ? parts.map((p) => closing[p.key]).join("\n\n") : "";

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
            <li key={p.key} className={p.key === "punchline" ? "call-closing__punchline" : undefined}>
              <span className="call-closing__label">{p.label}</span>
              <span>{closing[p.key]}</span>
            </li>
          ))}
        </ol>
      )}

      {closing?.review && (
        <div className="call-closing__review">
          <span className="call-closing__label">후기 부탁 (따로 보내세요)</span>
          <p>{closing.review}</p>
          <CopyButton text={closing.review} label="후기 메시지 복사" />
        </div>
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
