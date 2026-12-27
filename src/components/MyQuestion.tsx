import { useState } from "react";
import { unquote } from "../lib/callText";

interface MyQuestionProps {
  /** Asked, but the client's answer has not been entered yet. */
  waiting: string[];
  disabled?: boolean;
  onAdd: (question: string) => void;
  onRemove: (index: number) => void;
}

/** Records a question the counselor thought of, and copies it so it can be pasted into the chat. */
export function MyQuestion({ waiting, disabled, onAdd, onRemove }: MyQuestionProps) {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState<boolean | null>(null);
  const question = unquote(text);

  async function add() {
    if (!question || disabled) return;
    onAdd(question);
    setText("");
    setCopied(
      await navigator.clipboard.writeText(question).then(
        () => true,
        () => false,
      ),
    );
  }

  return (
    <div className="call-composer my-question no-print">
      <label className="call-composer__label" htmlFor="my-question-input">
        🙋 내가 내담자에게 하는 질문 (보낼 말)
      </label>
      <textarea
        id="my-question-input"
        className="call-composer__input my-question__input"
        placeholder="예: 그분과 마지막으로 만난 건 언제예요?"
        rows={2}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setCopied(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            add();
          }
        }}
      />
      <button type="button" className="btn" onClick={add} disabled={!question || disabled}>
        기록하고 복사
      </button>
      {copied !== null && (
        <p className="call-composer__privacy" role="status">
          {copied ? "기록하고 복사했어요. 채팅창에 붙여넣으세요." : "기록했어요. 복사는 되지 않았으니 아래 질문을 길게 눌러 복사하세요."}
        </p>
      )}
      {waiting.length > 0 && (
        <ul className="my-question__waiting" aria-label="답을 기다리는 질문">
          {waiting.map((q, i) => (
            <li key={i}>
              <span>🙋 {q}</span>
              <button type="button" className="btn btn--ghost" onClick={() => onRemove(i)} aria-label={`질문 지우기: ${q}`}>
                지우기
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
