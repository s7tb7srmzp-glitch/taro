import { useState } from "react";
import type { CounselorNote } from "../lib/types";
import { ChatMessages } from "./ChatMessages";

interface AskAssistantProps {
  notes: CounselorNote[];
  disabled?: boolean;
  /** A note steers later replies, so one that went wrong can be taken out. */
  onRemove: (note: CounselorNote) => void;
  onAsk: (question: string, onText: (textSoFar: string) => void) => Promise<void>;
}

/** The answer part of a reply that is still arriving. */
function answerSoFar(raw: string): string {
  return (raw.split(/===\s*답\s*===/)[1] ?? "").split("\n==")[0].trim();
}

/** The counselor's own questions about the reading. Private: nothing here is sent unless it is copied. */
export function AskAssistant({ notes, disabled, onRemove, onAsk }: AskAssistantProps) {
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState<string | null>(null);
  const canAsk = question.trim().length > 0 && !pending && !disabled;

  async function ask() {
    if (!canAsk) return;
    setPending(true);
    setPreview("");
    setError(null);
    try {
      await onAsk(question.trim(), (text) => setPreview(answerSoFar(text)));
      setQuestion("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "답을 만들지 못했어요.");
    } finally {
      setPending(false);
    }
  }

  return (
    <details className="call-fold ask-assistant no-print">
      <summary>🔎 앱에게 해석 물어보기 (나만 봄){notes.length > 0 && ` (${notes.length})`}</summary>
      <div className="call-fold__body">
        <p className="call-composer__privacy">
          선생님만 보는 답이에요. 여기서 정한 해석은 다음 답장, 최초 해석 다시 생성, PDF 글에 반영돼요. 질문도 외부
          AI(Anthropic Claude API)로 전송되니 실명·연락처는 적지 마세요.
        </p>
        {notes.map((note, i) => (
          <div key={i} className="ask-assistant__note">
            <p className="ask-assistant__question">Q. {note.question}</p>
            <p className="ask-assistant__answer">{note.answer}</p>
            {note.message && (
              <>
                <p className="ask-assistant__question">내담자에게 보낸다면</p>
                <ChatMessages text={note.message} />
              </>
            )}
            <button type="button" className="btn btn--ghost" onClick={() => onRemove(note)}>
              이 문답 지우기
            </button>
          </div>
        ))}
        <textarea
          className="call-composer__input ask-assistant__input"
          placeholder="예: 5월에서 7월은 이어서 보면 끝나는 흐름 아니야?"
          rows={2}
          value={question}
          disabled={pending}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              ask();
            }
          }}
        />
        <button type="button" className="btn" onClick={ask} disabled={!canAsk}>
          {pending ? "생각하는 중…" : "물어보기"}
        </button>
        {pending && preview && <p className="ask-assistant__answer">{preview} ✍️</p>}
        {error && (
          <p className="call-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </details>
  );
}
