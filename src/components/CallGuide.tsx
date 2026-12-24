import type { CallGuideKind, CallScript } from "../lib/types";
import { GUIDE_KIND_TEXT } from "../lib/callText";
import { CopyButton } from "./ChatMessages";

interface CallGuideProps {
  script: CallScript;
  onCloseCall: () => void;
}

interface CurrentGuide {
  kind: CallGuideKind | null;
  text: string;
}

function currentGuide(script: CallScript): CurrentGuide {
  if (script.guide) return { kind: script.guide.kind, text: script.guide.text };
  if (script.questionToAsk) return { kind: "confirm", text: script.questionToAsk };
  return { kind: null, text: "내담자의 답장을 기다려 보세요." };
}

/** "다음 상담 진행 가이드": one suggested move — a confirming question, a deeper question, or wrapping up. */
export function CallGuide({ script, onCloseCall }: CallGuideProps) {
  const guide = currentGuide(script);
  return (
    <div className={`call-guide${guide.kind ? ` call-guide--${guide.kind}` : ""}`}>
      <div className="call-guide__head">
        <span className="call-guide__title">🧭 다음 상담 진행 가이드</span>
        {guide.kind && <span className="call-guide__kind">{GUIDE_KIND_TEXT[guide.kind]}</span>}
      </div>
      <p className="call-guide__text">{guide.text}</p>
      {(guide.kind === "confirm" || guide.kind === "deepen") && <CopyButton text={guide.text} label="질문 복사" />}
      {guide.kind === "close" && (
        <button type="button" className="btn no-print" onClick={onCloseCall}>
          상담 마무리 메시지 만들기
        </button>
      )}
    </div>
  );
}
