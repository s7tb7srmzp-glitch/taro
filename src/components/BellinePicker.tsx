import { BELLINE_BY_NO, BELLINE_CARDS, TONE_MARK } from "../data/belline";
import { BELLINE_MAX, bellineAnswer, judgeBelline } from "../lib/belline";
import type { BellineAnswer, BellineDraw } from "../lib/types";

interface BellinePickerProps {
  draw: BellineDraw | undefined;
  onChange: (draw: BellineDraw) => void;
  locked?: boolean;
  /** Offers a line for the yes-or-no question, where the question isn't written elsewhere. */
  withQuestion?: boolean;
}

/** Tap the Belline cards drawn from the real deck; the app works out O or X and the counselor can overrule it. */
export function BellinePicker({ draw, onChange, locked, withQuestion }: BellinePickerProps) {
  const cards = draw?.cards ?? [];
  const { reason } = judgeBelline(cards);
  const answer = bellineAnswer(draw);

  function toggle(no: number) {
    const next = cards.includes(no) ? cards.filter((n) => n !== no) : [...cards.slice(0, BELLINE_MAX - 1), no];
    // The answer belongs to the cards, so new cards are judged afresh.
    onChange({ cards: next, question: draw?.question });
  }

  return (
    <div className="belline">
      {withQuestion && (
        <label className="field">
          <span className="field__label">O/X로 물을 질문 (비우면 사연의 질문)</span>
          <input
            type="text"
            placeholder="예: 그 사람이 저에게 마음이 있을까요?"
            value={draw?.question ?? ""}
            disabled={locked}
            onChange={(e) => onChange({ cards, chosen: draw?.chosen, question: e.target.value })}
          />
        </label>
      )}
      <p className="belline__hint">뽑은 카드의 번호를 눌러 주세요. 보통 3장이에요. ({cards.length}/{BELLINE_MAX})</p>
      <ul className="belline__grid" aria-label="벨린 카드 53장">
        {BELLINE_CARDS.map((c) => (
          <li key={c.no}>
            <button
              type="button"
              data-belline={c.no}
              aria-pressed={cards.includes(c.no)}
              className={`belline__card belline__card--${c.tone}${cards.includes(c.no) ? " belline__card--on" : ""}`}
              onClick={() => toggle(c.no)}
              disabled={locked}
            >
              <strong>{c.no}</strong>
              <span>{c.name}</span>
            </button>
          </li>
        ))}
      </ul>
      {cards.length > 0 && (
        <div className="belline__result" role="status">
          <p>{cards.map((no) => `${no} ${BELLINE_BY_NO[no].name} ${TONE_MARK[BELLINE_BY_NO[no].tone]}`).join("  ·  ")}</p>
          <div className="call-chips" role="group" aria-label="벨린의 답">
            {(["O", "X"] as BellineAnswer[]).map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={answer === a}
                className={`call-chip${answer === a ? " call-chip--on" : ""}`}
                onClick={() => onChange({ cards, chosen: a, question: draw?.question })}
                disabled={locked}
              >
                {a === "O" ? "O 그렇다" : "X 아니다"}
              </button>
            ))}
          </div>
          <p className="belline__hint">
            {draw?.chosen && draw.chosen !== judgeBelline(cards).answer ? "선생님이 정한 답이에요." : reason}
          </p>
        </div>
      )}
    </div>
  );
}
