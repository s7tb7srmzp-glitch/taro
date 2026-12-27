import { useEffect, useRef, useState } from "react";
import { CHAT_SPREADS_BY_ID, NAMED_SPREAD_ID } from "../data/chatSpreads";
import { requestPositionNames } from "../lib/ai";

interface PositionNamesProps {
  names: string[] | undefined;
  onChange: (names: string[]) => void;
  /** What the names should fit: the story, and the follow-up question if there is one. */
  story: string;
  apiKeyPresent: boolean;
}

const POSITIONS = CHAT_SPREADS_BY_ID[NAMED_SPREAD_ID].positions;

/** The three positions of the three-card spread, named for this story before any card is drawn. */
export function PositionNames({ names, onChange, story, apiKeyPresent }: PositionNamesProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Names must not change once the cards are being laid out, even if a suggestion arrives late.
  const openRef = useRef(true);
  useEffect(() => {
    openRef.current = true;
    return () => {
      openRef.current = false;
    };
  }, []);

  async function suggest() {
    setLoading(true);
    setError(null);
    try {
      const suggested = await requestPositionNames(story);
      if (openRef.current) onChange(suggested);
    } catch (e) {
      setError(e instanceof Error ? e.message : "자리를 제안받지 못했어요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="position-names" role="group" aria-label="세 자리 이름">
      <p className="position-names__title">이 사연에서 볼 세 자리 (직접 고칠 수 있어요)</p>
      <div className="position-names__fields">
        {POSITIONS.map((p, i) => (
          <label key={p.id} className="field">
            <span className="field__label">{i + 1}번 자리</span>
            <input
              type="text"
              maxLength={20}
              placeholder={p.label}
              value={names?.[i] ?? ""}
              disabled={loading}
              onChange={(e) => onChange(POSITIONS.map((_, j) => (j === i ? e.target.value : (names?.[j] ?? ""))))}
            />
          </label>
        ))}
      </div>
      <button type="button" className="btn btn--ghost" onClick={suggest} disabled={loading || !story.trim() || !apiKeyPresent}>
        {loading ? "자리를 정하는 중이에요…" : "사연에 맞는 자리 제안받기"}
      </button>
      {error && (
        <p className="call-error" role="alert">
          {error}
        </p>
      )}
      <p className="interpretation-panel__hint">자리는 카드를 뽑기 전에 정해요. 비워 두면 과거·현재·미래로 봐요.</p>
    </div>
  );
}
