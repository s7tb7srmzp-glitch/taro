import { StreamPreview } from "./StreamPreview";

interface CallScriptPanelProps {
  loading: boolean;
  error: string | null;
  onGenerate: () => void;
  canGenerate: boolean;
  hint?: string;
  /** The reply as written so far. */
  preview?: string;
}

/** Shown before a script exists: the generate button, a loading state, and retry on failure. */
export function CallScriptPanel({ loading, error, onGenerate, canGenerate, hint, preview = "" }: CallScriptPanelProps) {
  return (
    <div className="call-script-panel">
      {loading ? (
        <>
          <div className="call-loading" role="status">
            <span className="call-spinner" aria-hidden="true" />
            <span>채팅 답변을 쓰는 중이에요… 완성된 메시지부터 복사할 수 있어요.</span>
          </div>
          <StreamPreview text={preview} />
        </>
      ) : (
        <button
          type="button"
          className="btn btn--primary btn--large no-print"
          onClick={onGenerate}
          disabled={!canGenerate}
        >
          채팅 답변 생성
        </button>
      )}

      {!loading && hint && <p className="interpretation-panel__hint">{hint}</p>}

      {!loading && error && (
        <div className="call-error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn" onClick={onGenerate} disabled={!canGenerate}>
            다시 시도
          </button>
        </div>
      )}
    </div>
  );
}
