import { useEffect, useRef, useState } from "react";
import { SpreadPicker } from "./SpreadPicker";
import { PositionNames } from "./PositionNames";
import { CHAT_SPREADS, CHAT_SPREADS_BY_ID, NAMED_SPREAD_ID } from "../data/chatSpreads";
import { requestSpreadRecommendations, type SpreadRecommendation } from "../lib/ai";
import type { SessionInfo } from "../lib/types";

interface ChatSetupProps {
  session: SessionInfo;
  onSessionChange: (session: SessionInfo) => void;
  spreadId: string | null;
  onSelectSpread: (id: string) => void;
  positionNames: string[] | undefined;
  onPositionNames: (names: string[]) => void;
  apiKeyPresent: boolean;
}

const RANK_TEXT = ["가장 잘 맞아요", "가볍고 빠르게", "더 깊게"];

/** Before the reading: the client's story, three suggested spreads, or a manual pick. */
export function ChatSetup({
  session,
  onSessionChange,
  spreadId,
  onSelectSpread,
  positionNames,
  onPositionNames,
  apiKeyPresent,
}: ChatSetupProps) {
  const [recommendations, setRecommendations] = useState<SpreadRecommendation[]>([]);
  const [recommendedFor, setRecommendedFor] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** The names as the app last suggested them; the counselor's own wording is never overwritten. */
  const suggestedRef = useRef<string[] | undefined>(undefined);
  const namesRef = useRef(positionNames);
  namesRef.current = positionNames;
  const openRef = useRef(true);
  useEffect(() => {
    openRef.current = true;
    return () => {
      openRef.current = false;
    };
  }, []);

  const story = session.question.trim();
  const stale = recommendations.length > 0 && recommendedFor !== story;
  const selected = spreadId ? CHAT_SPREADS_BY_ID[spreadId] : undefined;

  async function recommend() {
    if (loading || !story) return;
    setLoading(true);
    setError(null);
    try {
      const { spreads, positionNames: suggested } = await requestSpreadRecommendations(story);
      if (!openRef.current) return;
      setRecommendations(spreads);
      const now = namesRef.current;
      const untouched = !now?.some((n) => n.trim()) || now === suggestedRef.current;
      if (suggested && untouched) {
        suggestedRef.current = suggested;
        onPositionNames(suggested);
      }
      setRecommendedFor(story);
    } catch (e) {
      setError(e instanceof Error ? e.message : "추천 중 오류가 발생했어요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <section className="setup-section">
        <h2>1. 내담자 사연</h2>
        <div className="session-form">
          <label className="field">
            <span className="field__label">닉네임 (실명 대신)</span>
            <input
              type="text"
              placeholder="닉네임"
              value={session.querentName}
              onChange={(e) => onSessionChange({ ...session, querentName: e.target.value })}
            />
          </label>
          <label className="field">
            <span className="field__label">날짜</span>
            <input type="date" value={session.date} onChange={(e) => onSessionChange({ ...session, date: e.target.value })} />
          </label>
          <label className="field field--wide">
            <span className="field__label">사연 / 질문</span>
            <textarea
              className="chat-story"
              rows={7}
              placeholder={"누구와 어떤 사이인지, 무슨 일이 있었는지(언제), 지금은 어떤지, 가장 궁금한 것 한 가지를 적어 주세요.\n실명·연락처는 지워 주세요."}
              value={session.question}
              onChange={(e) => onSessionChange({ ...session, question: e.target.value })}
            />
          </label>
        </div>
      </section>

      <section className="setup-section">
        <h2>2. 배열법 고르기</h2>
        {loading ? (
          <div className="call-loading" role="status">
            <span className="call-spinner" aria-hidden="true" />
            <span>사연에 맞는 배열법을 찾는 중이에요…</span>
          </div>
        ) : (
          <button type="button" className="btn btn--primary" onClick={recommend} disabled={!story || !apiKeyPresent}>
            {recommendations.length > 0 ? "배열법 다시 추천받기" : "사연에 맞는 배열법 3개 추천받기"}
          </button>
        )}
        {!apiKeyPresent && <p className="interpretation-panel__hint">추천을 받으려면 설정에서 API 키를 등록해주세요.</p>}
        {stale && <p className="interpretation-panel__hint">사연이 바뀌었어요. 필요하면 다시 추천받으세요.</p>}
        {error && !loading && (
          <div className="call-error" role="alert">
            <p>{error}</p>
          </div>
        )}

        {recommendations.length > 0 && (
          <div className="spread-picker chat-recommend" aria-label="추천 배열법">
            {recommendations.map((r, i) => {
              const spread = CHAT_SPREADS_BY_ID[r.spreadId];
              return (
                <button
                  key={r.spreadId}
                  type="button"
                  aria-pressed={r.spreadId === spreadId}
                  className={`spread-picker__item${r.spreadId === spreadId ? " spread-picker__item--selected" : ""}`}
                  onClick={() => onSelectSpread(r.spreadId)}
                >
                  <span className="chat-recommend__rank">
                    추천 {i + 1} · {RANK_TEXT[i]}
                  </span>
                  <span className="spread-picker__name">{spread.name}</span>
                  <span className="spread-picker__count">{spread.positions.length}장</span>
                  <span className="spread-picker__summary">{r.reason || spread.summary}</span>
                </button>
              );
            })}
          </div>
        )}

        <details className="call-fold">
          <summary>다른 배열법 직접 고르기 ({CHAT_SPREADS.length}개)</summary>
          <SpreadPicker selectedId={spreadId} onSelect={onSelectSpread} spreads={CHAT_SPREADS} />
        </details>
        {selected && (
          <p className="chat-selected">
            선택한 배열법: <strong>{selected.name}</strong> ({selected.positions.length}장)
          </p>
        )}
        {spreadId === NAMED_SPREAD_ID && (
          <PositionNames names={positionNames} onChange={onPositionNames} story={story} apiKeyPresent={apiKeyPresent} />
        )}
      </section>
    </>
  );
}
