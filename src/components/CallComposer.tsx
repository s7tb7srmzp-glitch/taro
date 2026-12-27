import { useState } from "react";
import { REACTION_TAGS, classifyProposalAnswer, unquote } from "../lib/callText";
import type { CallTurnInput } from "../lib/ai";
import { StreamPreview } from "./StreamPreview";

interface CallComposerProps {
  onGenerate: (input: CallTurnInput, onText: (textSoFar: string) => void) => Promise<void>;
  /** Keeps the remark in the conversation without asking for a reply. */
  onRecord: (input: CallTurnInput) => void;
  disabled?: boolean;
  /** An extra-card proposal is waiting for the client's answer. */
  proposalPending?: boolean;
  /** The remark clearly accepts the pending proposal: go to card selection instead of a new script. */
  onAcceptProposal?: () => void;
}

/** Middle of the call screen: optional quick-reaction buttons + a short note, sent only on demand. */
export function CallComposer({ onGenerate, onRecord, disabled, proposalPending, onAcceptProposal }: CallComposerProps) {
  const [tags, setTags] = useState<string[]>([]);
  const [remark, setRemark] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Shown when a bare "네" might or might not answer the card proposal. */
  const [askIfAnswer, setAskIfAnswer] = useState(false);
  const [preview, setPreview] = useState("");

  const canSend = (tags.length > 0 || remark.trim().length > 0) && !pending && !disabled;

  function toggle(tag: string) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  function clearInput() {
    setTags([]);
    setRemark("");
    setAskIfAnswer(false);
  }

  function acceptProposal() {
    onAcceptProposal?.();
    clearInput();
  }

  function send() {
    if (!canSend) return;
    if (proposalPending && onAcceptProposal) {
      const answer = classifyProposalAnswer(remark);
      if (answer === "accept") return acceptProposal();
      if (answer === "unclear") return setAskIfAnswer(true);
    }
    return generate();
  }

  function record() {
    if (!canSend) return;
    onRecord({ tags, remark: unquote(remark) });
    setError(null);
    clearInput();
  }

  async function generate() {
    if (!canSend) return;
    setAskIfAnswer(false);
    setPending(true);
    setPreview("");
    setError(null);
    try {
      await onGenerate({ tags, remark: unquote(remark) }, setPreview);
      clearInput();
    } catch (e) {
      setError(e instanceof Error ? e.message : "답장 생성 중 오류가 발생했어요.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="call-composer no-print">
      <div className="call-composer__label">💬 내담자가 보낸 채팅 (받은 말)</div>
      <div className="call-chips" role="group" aria-label="내담자 반응 버튼">
        {REACTION_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            aria-pressed={tags.includes(tag)}
            className={`call-chip${tags.includes(tag) ? " call-chip--on" : ""}`}
            onClick={() => toggle(tag)}
            disabled={pending}
          >
            {tag}
          </button>
        ))}
      </div>
      <textarea
        id="call-reaction-input"
        className="call-composer__input"
        placeholder="내담자의 채팅을 붙여넣어 주세요. 예: 다시 만나고 싶은데 예전처럼 될까 걱정돼요"
        rows={3}
        value={remark}
        disabled={pending}
        onChange={(e) => {
          setRemark(e.target.value);
          setAskIfAnswer(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send();
          }
        }}
      />
      <p className="call-composer__privacy">
        붙여넣은 채팅은 답장을 만들기 위해 외부 AI(Anthropic Claude API)로 전송돼요. 실명·연락처
        같은 정보는 지우고 붙여넣으세요.
      </p>
      <button type="button" className="btn btn--primary call-composer__send" onClick={send} disabled={!canSend}>
        {pending ? "답장 만드는 중…" : "답장 만들기"}
      </button>
      <button type="button" className="btn" onClick={record} disabled={!canSend}>
        답장 없이 기록만 하기
      </button>

      {askIfAnswer && proposalPending && (
        <div className="call-composer__confirm" role="alert">
          <p>“{remark.trim()}”가 추가 카드 제안에 대한 대답인가요?</p>
          <div className="call-composer__confirm-actions">
            <button type="button" className="btn btn--primary" onClick={acceptProposal}>
              네, 카드 뽑기
            </button>
            <button type="button" className="btn" onClick={generate}>
              아니요, 일반 답장으로
            </button>
          </div>
        </div>
      )}

      {pending && (
        <>
          <div className="call-loading" role="status">
            <span className="call-spinner" aria-hidden="true" />
            <span>답장을 쓰는 중이에요… 입력한 내용은 그대로 남아 있어요.</span>
          </div>
          <StreamPreview text={preview} />
        </>
      )}
      {error && (
        <div className="call-error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn" onClick={generate} disabled={!canSend}>
            다시 시도
          </button>
        </div>
      )}
    </div>
  );
}
